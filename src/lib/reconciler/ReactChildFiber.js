/**
 *@description 这个方法主要来协调子节点,这里进行一些diff算法
 @param {FiberNode} returnFiber 需要协调节点的父fiber
 @param {Vnode} children 需要协调的子节点的Vnode树
 * 
 */

import { isArr, isStrOrNum, Update } from "../shared/utils";
import createFiber from "./ReactFiber";
import {
  sameNode,
  placeChild,
  deleteRemainingChindren,
  mapRemainingChildren,
  deleteChild,
} from "./ReactChildFiberAssistant";

export function reconcilerChildren(returnFiber, children) {
  //如果children 是一个字符串或者数字的话,说明这是一个文本节点,那么不需要额外处理
  // 他已经在updateNode函数中处理过了,所以这里直接返回就好了
  if (isStrOrNum(children) || typeof children === "number") return;

  //做一些包装工作,如果dom中只有一个子节点,那么children就是一个vnode,并不是一个数组,所以要包装一下,统一格式
  const newChildren = isArr(children) ? children : [children];
  let previousNewFiber = null; //上一个新的fiber节点
  let oldFiber = returnFiber.alternate?.child; //老的fiber节点,如果有的话
  let i = 0; //索引,用来给新的fiber节点添加index属性的
  let lastPlacedIndex = 0; //上一个被放置的fiber节点的index,用来判断新的fiber节点是否需要移动的

  let shouldTrackSideEffects = !!returnFiber.alternate; //是否需要追踪副作用,如果有老的fiber节点了,说明不是第一次渲染了,需要追踪副作用了

  let nextOldFiber = null; //存储在一个旧的fiber对象,暂时存储当前的旧的fiber对象

  // diff 整体可以总结为5个大步骤
  // 1、第一轮遍历(从左往右遍历新节点的VNode,同时比较旧节点的fiber看看是不是能够复用)
  // 如果节点能够复用,就继续循环向右遍历
  // 如果节点不能够复用,就跳出循环,结束第一轮遍历
  // 2、检查newChildren是否完成了遍历,因为第一轮结束右两种情况
  //  中途跳出循环的
  //  循环结束完成的(这里如果遍历完成但是旧节点(fiber)还存在,那么就需要删除旧节点)
  // 3、初次渲染
  // 初次渲染的特殊情况,如果旧节点遍历完成了,但是还有新节点剩余,那么这些新节点也是第一次渲染
  // 4、处理新旧节点都还有剩余的情况
  // (1)将旧的节点放在一个map中,方便之后查找
  // (2)遍历剩余新节点,使用新节点的key在map中那个查找旧节点,看看是不是有能够复用的,如果有能够复用的就拿来用,并且删除map中的旧节点
  // 5、整个新节点遍历完成之后如果map中还有剩余的旧节点,那么就直接删除

  //1
  //第一轮遍历,尝试复用节点
  for (; oldFiber && i < newChildren.length; i++) {
    //第一次并不会进入这个循环,因为没有oldFiber
    //首先拿到一个VNode
    const newChild = newChildren[i];
    if (newChild == null) continue;
    //在判断节点是否能够复用之前先给nextOldFiber 赋值
    // 这里有一些特殊情况
    // old 是 1,2,3,4,5,但是进行了一些修改之后现在剩下5,4
    // 这个时候 old 5(4),4(3)。new为 4(3),1,2,3,5(4)
    // 这个时候旧节点的index是大于i 因此我们需要将nextOldFiber 暂存为oldFiber
    if (oldFiber.index > i) {
      nextOldFiber = oldFiber;
      oldFiber = null;
    } else {
      nextOldFiber = oldFiber.sibling;
    }

    //判断是否能够复用

    const same = sameNode(newChild, oldFiber);

    if (!same) {
      if (oldFiber === null) {
        // 还原oldfiber,方便后续使用
        oldFiber = nextOldFiber;
      }
      //不能复用跳出循环,第一轮结束
      break;
    }

    //如果走到这里说明可以复用,那么创建一个新的fiber
    const newFiber = createFiber(newChild, returnFiber);
    // 复用就fiber上面的信息,特别是DOM节点

    Object.assign(newFiber, {
      alternate: oldFiber,
      stateNode: oldFiber.stateNode,
      flags: Update,
    });

    // 更新lastPlacedIndex
    lastPlacedIndex = placeChild(
      newFiber,
      lastPlacedIndex,
      i,
      shouldTrackSideEffects,
    );

    // 将newFiber 添加到fiber树中
    if (previousNewFiber === null) {
      //这里说明是第一个子节点
      returnFiber.child = newFiber;
    } else {
      // 说明当前生成的这个fiber不是第一个子节点,需要和上一个新的fiber串联起来
      previousNewFiber.sibling = newFiber;
    }

    // 更新previousNewFiber
    previousNewFiber = newFiber;
    // oldFiber存储下一个旧节点的信息
    oldFiber = nextOldFiber;
  }

  // 2
  /**
   * 走到这里有两种情况
   * 1、初次渲染
   * 2、循环走完了,说明是更新的
   */
  if (i === newChildren.length) {
    // 如果还有剩余的旧节点就需要删除
    deleteRemainingChindren(returnFiber, oldFiber);
    return;
  }

  //3、初次渲染
  if (!oldFiber) {
    // 说明是初次渲染,需要将数组中的每一个元素都生成一个fiber对象
    // 然后将这些fiber串联起来
    for (; i < newChildren.length; i++) {
      const newChildVNode = newChildren[i];
      if (newChildVNode == null || newChildVNode === undefined) continue; //如果这个元素是null或者undefined的话就跳过,不生成fiber了
      const newFiber = createFiber(newChildVNode, returnFiber);

      //更新lastPlacedIndex
      lastPlacedIndex = placeChild(
        newFiber,
        lastPlacedIndex,
        i,
        shouldTrackSideEffects,
      );

      // 然后将新的fiber 加入到fiber树中
      if (previousNewFiber === null) {
        //这里说明是第一个子节点
        returnFiber.child = newFiber;
      } else {
        // 说明当前生成的这个fiber不是第一个子节点,需要和上一个新的fiber串联起来
        previousNewFiber.sibling = newFiber;
      }

      //更新previousNewFiber
      previousNewFiber = newFiber;
    }
  }

  //4、处理新旧节点都还有剩余的情况

  //旧节点的map
  const existingChildren = mapRemainingChildren(oldFiber);

  // 遍历剩余的新节点
  for (; i < newChildren.length; i++) {
    //先拿到当前的VNode
    const newChild = newChildren[i];
    if (newChild === null) continue;

    //根据新节点的VNode 生成新的fiber
    const newFiber = createFiber(newChild, returnFiber);

    //去旧节点的map中寻找是否有可以复用的
    const matchedFiber = existingChildren.get(newFiber.key || newFiber.index);
    //有可能找到了,有可能没有找到
    if (matchedFiber) {
      //找到了可以复用
      Object.assign(newFiber, {
        stateNode: matchedFiber.stateNode,
        alternate: matchedFiber,
        flags: Update,
      });
      //删除map中旧fiber
      existingChildren.delete(newFiber.key || newFiber.index);

      //更新lastPlacedIndex的值
      lastPlacedIndex = placeChild(
        newFiber,
        lastPlacedIndex,
        i,
        shouldTrackSideEffects,
      );

      //形成链表
      if (previousNewFiber === null) {
        //说明是第一个
        returnFiber.child = newFiber;
      } else {
        //生成的fiber并不是父fiber的第一个子fiber
        previousNewFiber.sibling = newFiber;
      }

      //更新previousNewFiber
      previousNewFiber = newFiber;
    }

    //5、如果还有剩余的旧节点,就把剩余的删除
    if (shouldTrackSideEffects) {
      existingChildren.forEach((child) => {
        deleteChild(returnFiber, child);
      });
    }
  }
}

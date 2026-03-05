/**
 * @description 该文件主要辅助diff算法提供一些方法
 */

import { Placement } from "../shared/utils";
import { scheduleCallback } from "../scheduler/Scheduler";

/**
 * @description 判断两个节点是否相同
 * 层级相同
 * type相同
 * key相同
 * @param {*} a 新节点(vnode)
 * @param {*} b 旧节点(fiber)
 */
export function sameNode(a, b) {
  return a && a.type === b.type && a.key === b.key;
}

/**
 * @description 这个方法主要用来更新 lastPlacedIndex 的值,以及给新的fiber添加一些副作用标记
 * old 是 1,2,3,4,5
 * new 是 5,1,2,3,4
 * 之前的5索引值是4
 * 那么我们需要记录这个值
 * 通过判断这个值来决定当前的fiber是修改还是移动
 *@param {FiberNode} newFiber 新的fiber节点 就是刚刚创建的那个fiber节点
 *@param {number} lastPlacedIndex 上一个被放置的fiber节点的index
 *@param {number} newIndex 当前新的fiber节点的index
 *@param {boolean} shouldTrackSideEffects 是否需要追踪副作用,如果是初次渲染的话就不需要追踪副作用了,如果是更新的话就需要追踪副作用了
 *
 */
export function placeChild(
  newFiber,
  lastPlacedIndex,
  newIndex,
  shouldTrackSideEffects,
) {
  newFiber.index = newIndex; //给新的fiber添加index属性
  if (!shouldTrackSideEffects) {
    //如果不需要追踪副作用,说明是初次渲染了,那么就直接返回lastPlacedIndex就好了,因为初次渲染的时候是没有移动的,所以lastPlacedIndex不需要更新
    return lastPlacedIndex;
  }

  // 首先拿到旧的fiber节点
  const current = newFiber.alternate;
  if (current) {
    //首先获取到旧fiber的index值
    const oldIndex = current.index;
    if (oldIndex < lastPlacedIndex) {
      //  这里说明是移动的
      newFiber.flags |= Placement;
      return lastPlacedIndex;
    } else {
      return oldIndex;
    }
  } else {
    //说明当前的fiber是初次渲染
    newFiber.flags |= Placement;
    return lastPlacedIndex;
  }
}

/**
 *
 * @param returnFiber 父fiber
 * @param child2Delete 需要删除的子fiber
 */

export function deleteChild(returnFiber, child2Delete) {
  //这里的删除只是将要删除的fiber做一个标记,将他们放入到一个删除数组里面
  const deleteions = returnFiber.deleteions;
  if (deleteions) {
    //如果已经有了就直接push进去
    returnFiber.deleteions.push(child2Delete);
  } else {
    // 如果没有就初始化一个数组,并且将删除的子fiber放入到数组中
    returnFiber.deleteions = [child2Delete];
  }
}

/**
 * @description  这里涉及到要删除多个子节点,删除多个节点也就是一个个删除
 * @param returnFiber 父fiber
 * @param currentFirstChind  旧的第一个待删除的子fiber
 *
 */

export function deleteRemainingChindren(returnFiber, currentFirstChind) {
  let child2Delete = currentFirstChind;
  while (child2Delete) {
    deleteChild(returnFiber, child2Delete);
    child2Delete = child2Delete.sibling;
  }
}

/**
 * @description 将旧的子节点构建到一个map中
 * @param currentFirstChind 旧fiber
 *
 */

export function mapRemainingChildren(currentFirstChind) {
  const existingChildren = new Map();
  let existingChild = currentFirstChind;

  while (existingChild) {
    existingChildren.set(
      existingChild.key || existingChild.index,
      existingChild,
    );
    //切换到下一个兄弟节点
    existingChild = existingChild.sibling;
  }

  return;
}

/**
 * @description 取出fiber中的updateQueue 中的副作用依次执行
 * @param wip fiber对象
 */
export function invokeHooks(wip) {
  const { updateQueue } = wip;
  for (let i = 0; i < updateQueue.length; i++) {
    // 取出每一个副作用对象
    const effect = updateQueue[i];

    //检查是否有清除方法,有的话先执行清除方法
    if (effect.destory) {
      effect.destory();
    }

    //然后将副作用方放到任务队列中执行
    scheduleCallback(() => {
      effect.destory = effect.create();
    });
  }
}

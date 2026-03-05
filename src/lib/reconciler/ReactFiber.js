import { Placement, isStrOrNum, isFn, isUndefined } from "../shared/utils";
import {
  FunctionComponent,
  ClassComponent,
  HostComponent,
  HostText,
  Fragment,
} from "./ReactWorkTags";

/**
 * @param {VNode} vnode 当前的vnode节点
 * @param {fiber} returnFiber 父fiber节点
 *
 */

function createFiber(vnode, returnFiber) {
  const fiber = {
    type: vnode.type, //fiber节点的类型
    key: vnode.key, //fiber节点的key
    props: vnode.props, //fiber节点的属性
    stateNode: null, // 当前fiber对应的真实DOM节点或者null

    //整个fiber是链表的形式连接起来的，child指向第一个子节点，sibling指向下一个兄弟节点,return指向父节点
    child: null, //第一个子节点
    sibling: null, //下一个兄弟节点
    return: returnFiber, // 父fiber节点

    //副作用标记，标记当前fiber需要执行的副作用操作
    flags: Placement,

    //当前节点在当前层级的位置
    index: null,

    //fiber切换指针 存储旧的fiber对象
    alternate: null,

    //存储具体的数据(hook信息)
    memorizedState: null,
  };

  //还需要处理fiber的tag的值
  // tag的值是什么取决于vnode的type的值
  const type = vnode.type;
  if (isStrOrNum(type)) {
    //如果type是字符串，说明是原生组件
    fiber.tag = HostComponent;
  } else if (isFn(type)) {
    //函数组件比较特殊,类组件(class xxx())和函数组件(f xxx())都属于函数类型，所以需要区分一下
    //通过判断type.prototype上有没有isReactComponent属性来区分是类组件还是函数组件
    //TODO isReactComponent这个属性是React自己加上去的，后续我们也会加上去
    fiber.tag =
      type.prototype && type.prototype.isReactComponent
        ? ClassComponent
        : FunctionComponent;
  } else if (isUndefined(type)) {
    //如果type是undefined，说明是HostText纯文本 组件
    fiber.tag = HostText;
    //文本节点的props是一个字符串，所以需要把vnode本身当做props传给fiber
    fiber.props = { children: vnode };
  } else {
    fiber.tag = Fragment;
  }
  return fiber;
}

export default createFiber;

import { updateNode } from "../shared/utils";
import { reconcilerChildren } from "./ReactChildFiber";
import { renderWithHooks } from "../react/ReactHooks";

/**
 *
 * @param {*} wip 需要更新的fiber节点
 * @description: 这个函数表示这里处理的肯定是一个HostComponent类型的fiber节点了，在这里我们需要根据这个fiber节点的type来创建对应的DOM节点，并且把这个DOM节点保存在fiber节点的stateNode属性上
 *
 */

export function updateHostComponent(wip) {
  //创建真实的DOM节点
  if (!wip.stateNode) {
    const dom = document.createElement(wip.type);
    wip.stateNode = dom;

    //这里还需要把这个DOM节点的属性和子节点都更新一下
    updateNode(wip.stateNode, {}, wip.props);

    // 这里运行之后就说明这个fiber节点对应的DOM节点已经创建好了，它的stateNode已经有值了,并且属性和子节点也都更新好了，

    //到这里说明所有的子节点Vnode都处理完成了,fiber树已经形成了
    // console.log("fiber树已经形成了", wip);
  }
  // 下面处理子节点
  reconcilerChildren(wip, wip.props.children);
}

//处理纯文本
export function updateHostTextComponent(wip) {
  if (!wip.stateNode) {
    const textNode = document.createTextNode(wip.props.children);
    wip.stateNode = textNode;
    //这里还需要把这个DOM节点的属性和子节点都更新一下
    updateNode(wip.stateNode, {}, wip.props);
  }
}

//处理函数组件
export function updateFunctionComponent(wip) {
  // 在处理函数组件之前先处理Hook
  renderWithHooks(wip);

  //处理fiber树
  const { type, props } = wip;
  const children = type(props); //函数组件的type就是一个函数，调用这个函数就会得到这个函数组件的子节点Vnode树
  reconcilerChildren(wip, children); //根据这个子节点Vnode树来生成对应的fiber树
}

//处理类组件
export function updateClassComponent(wip) {
  const { type, props } = wip;
  const instance = new type(props); //类组件的type就是一个类，创建这个类的实例就会得到这个类组件的子节点Vnode树
  const children = instance.render(); //调用这个实例的render方法就会得到这个类组件的子节点Vnode树
  reconcilerChildren(wip, children); //根据这个子节点Vnode树来生成对应的fiber树
}

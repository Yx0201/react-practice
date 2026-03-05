import createFiber from "../reconciler/ReactFiber";
import scheduleUpdateOnFiber from "../reconciler/ReactFiberWorkLoop";

/**
 * @description: 更新容器的方法
 * @param {Vnode} element 需要挂在到根节点的Vnode树
 * @param {HTMLElement} container 挂载的根节点
 *
 */
function updateContainer(element, container) {
  const fiber = createFiber(element, {
    type: container.nodeName.toLocaleLowerCase(),
    //第一个fiber对应的DOM节点就是根节点，所以stateNode指向container
    stateNode: container,
  });
  scheduleUpdateOnFiber(fiber);
}

class ReactDomRoot {
  constructor(container) {
    // 拿到的根节点在内部保存一份
    this._internalRoot = container;
  }

  /**
   * @param {Vnode} children 需要挂在到根节点的Vnode树
   */

  render(children) {
    updateContainer(children, this._internalRoot);
  }
}

const ReactDOM = {
  /**
   * @param {HTMLElement} container 挂载的跟节点
   * @returns {Root} Root对象，包含render方法
   *
   */
  createRoot(container) {
    return new ReactDomRoot(container);
  },
};
export default ReactDOM;

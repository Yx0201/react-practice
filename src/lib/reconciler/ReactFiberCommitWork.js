import { Placement, Update, updateNode } from "../shared/utils";
import { FunctionComponent } from "./ReactWorkTags";
import { invokeHooks } from "./ReactChildFiberAssistant";

function getParentNode(wip) {
  let temp = wip;
  while (temp) {
    if (temp.stateNode) return temp.stateNode;

    //没有stateNode 可能说明是一个函数组件、类组件等等,继续向上找
    temp = temp.return;
  }
}

function commitNode(wip) {
  //首先需要获取这个fiber对应的父节点
  const parentNodeDOM = getParentNode(wip.return);

  //从fiber上拿到flags和stateNode

  const { flags, stateNode } = wip;

  //插入操作
  if (flags & Placement && stateNode) {
    parentNodeDOM.appendChild(wip.stateNode);
  }

  //更新操作
  if (flags & Update && stateNode) {
    updateNode(stateNode, wip.alternate.props, wip.props);
  }

  if (wip.deleteions) {
    // 有需要删除的节点
    commitDeletion(wip.deleteions, stateNode || parentNodeDOM);
  }

  if (wip.tag === FunctionComponent) {
    // 这个fiber是一个函数类型,需要处理一下hook
    invokeHooks(wip);
  }
}

export function commitWork(wip) {
  if (!wip) return;

  //整个commit提交有三个阶段

  //提交自己
  commitNode(wip);

  //提交子节点
  commitWork(wip.child);

  //提交兄弟节点
  commitWork(wip.sibling);
}

/**
 * @param fiber 要删除的fiber
 */
function getStateNode(fiber) {
  let temp = fiber;
  while (!temp.stateNode) {
    temp = temp.child;
  }
  return temp.stateNode;
}

/**
 * @param deleteions 当前fiber上的删除数组
 * @param parentNode 当前fiber对象对应的真实dom,如果当前的fiber没有dom,传递过来的就是父级的dom
 */
function commitDeletion(deleteions, parentNode) {
  for (let i = 0; i < deleteions.length; i++) {
    //取出每一个要删除的fiber对象
    const child = deleteions[i];
    parentNode.removeChild(getStateNode(child));
  }
}

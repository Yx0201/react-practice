// 这个文件负责整个react的运行流程

import beginWork from "./ReactFiberBeginWork";
import { completeWork } from "./ReactFiberCompleteWork";
import { commitWork } from "./ReactFiberCommitWork";
import { scheduleCallback } from "../scheduler/Scheduler";

let wip = null; // work in progress 保存正在执行的fiber

let wipRoot = null; // work in progress root 当前根节点的fiber

function scheduleUpdateOnFiber(fiber) {
  wip = fiber;
  wipRoot = fiber;

  // 目前先使用requestIdelCallback来模拟调度器的功能
  // 后面使用scheduler来实现调度器的功能(Message Channel)
  // 当浏览器的每一帧空闲的时候，就会执行workLoop这个函数
  // requestIdleCallback(workLoop);
  scheduleCallback(workLoop);
}

//requestIdleCallback版本
// function workLoop(deadline) {
//   while (wip && deadline.timeRemaining() > 0) {
//     //到这里说明有剩余时间,还有要剩余的需要执行的fiber
//     performUnitOfWork(); //这里负责处理fiber节点
//   }

//   //到这里就是没有时间了或者是fiber树已经处理完成了
//   if (!wip) {
//     console.log("fiber树已经处理完成");
//     commitRoot(); //提交fiber树
//   }
// }

//schedule版本

function workLoop(time) {
  while (wip) {
    if (time < 0) return false;
    performUnitOfWork(); //这里负责处理fiber节点
  }
  if (!wip && wipRoot) {
    commitRoot();
  }
}

/**
 * 处理fiber节点的函数
 * 首先处理当前的fiber节点
 * 通过深度优先遍历的方式来生成子节点fiber,然后继续处理
 * 在这里还会处理一些副作用的标记，比如Placement、Update、Deletion等 这里暂时不展开
 * 进行渲染
 * */
function performUnitOfWork() {
  //fiber节点开始处理
  beginWork(wip);

  //如果有子节点将子节点更新为wip
  if (wip.child) {
    wip = wip.child;
    return;
  }

  //到这里说明当前节点已经处理完成了，可以进行一些收尾工作了(提交副作用等)
  completeWork(wip);

  //没有子节点了就需要处理兄弟节点了
  let next = wip;
  while (next) {
    //如果有兄弟节点 就把兄弟节点更新为wip继续处理
    if (next.sibling) {
      wip = next.sibling;
      return;
    }
    next = next.return; //如果没有兄弟节点了就需要回到父节点了

    completeWork(next); //回到父节点了也需要进行一些收尾工作了(提交副作用等)
  }

  //到这里说明所有的节点都处理完成了，fiber树已经完全处理结束
  wip = null;
}

/**
 * @description 到这里就说明整个fiber的协调工作已经完成了,下面就进行commit阶段开始渲染
 */
function commitRoot() {
  commitWork(wipRoot);

  //渲染之后将根节fiber设置为null
  wipRoot = null;
}

export default scheduleUpdateOnFiber;

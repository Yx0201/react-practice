// 在这里根据fiber的tag的值来调用不同的方法
import {
  FunctionComponent,
  ClassComponent,
  HostComponent,
  HostText,
  Fragment,
} from "./ReactWorkTags";
import { updateHostComponent,updateHostTextComponent,updateFunctionComponent,updateClassComponent } from "./ReactFiberReconciler";

function beginWork(wip) {
  const tag = wip.tag;

  switch (tag) {
    case FunctionComponent:
      updateFunctionComponent(wip);
      // console.log("开始处理函数组件了");
      break;
    case ClassComponent:
      updateClassComponent(wip);
      // console.log("开始处理类组件了");
      break;
    case HostComponent:
      updateHostComponent(wip);
      // console.log("开始处理原生组件了");
      break;
    case HostText:
      updateHostTextComponent(wip);
      // console.log("开始处理文本组件了");
      break;
    case Fragment:
      // console.log("开始处理Fragment组件了");
      break;
    default:
      break;
  }
}

export default beginWork;

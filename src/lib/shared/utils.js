/**
 *
 * 对fiber对象要做的操作的标记
 */

export const NoFlags = 0b00000000000000000000; //没有副作用
export const Placement = 0b00000000000000000010; //插入
export const Update = 0b00000000000000000100; //更新
export const Deletion = 0b00000000000000001000; //删除
// ...还有其他暂时不拓展

// 判断是不是字符串
export function isStrOrNum(s) {
  return typeof s === "string" || typeof s === "number";
}

//判断是不是函数
export function isFn(fn) {
  return typeof fn === "function";
}

//判断是不是undefined
export function isUndefined(s) {
  return typeof s === "undefined";
}

//判断是不是数组
export function isArr(arr) {
  return Array.isArray(arr);
}

/**
 * @description 负责更新DOM节点上的属性
 * @param {HTMLElement} node 需要更新属性的DOM节点
 * @param {Object} prevVal 之前的属性对象
 * @param {Object} nextVal 现在的属性对象
 */
export function updateNode(node, prevVal, nextVal) {
  //处理旧值
  Object.keys(prevVal).forEach((key) => {
    if (key === "children") {
      //这里需要判断一下children的类型，如果是字符串或者数字的话就直接更新文本内容，如果是数组的话就不处理了，数组的处理在后面会有专门的函数来处理
      if (isStrOrNum(prevVal[key]) || typeof prevVal[key] === "number") {
        node.textContent = "";
      }
    } else if (key.startsWith("on")) {
      //处理事件属性
      let eventName = key.slice(2).toLowerCase();
      //这里需要特殊处理一下如果绑定的事件是change的话,实际上绑定的是input事件,需要换一下名字
      if (eventName === "change") {
        eventName = "input";
      }
      node.removeEventListener(eventName, prevVal[key]);
    } else {
      //处理普通属性,比如id,className
      //检查一下新值中是不是没有或者改变了,如果没有了或者改变了那么就去除掉
      //   if (isUndefined(nextVal[key]) || nextVal[key] !== prevVal[key]) {
      //     node.removeAttribute(key);
      //   }

      if (!(key in nextVal)) {
        node[key] = "";
      }
    }
  });

  //处理新值
  Object.keys(nextVal).forEach((key) => {
    if (key === "children") {
      //文本直接赋值
      if (isStrOrNum(nextVal[key]) || typeof nextVal[key] === "number") {
        node.textContent = nextVal[key];
      }
    } else if (key.startsWith("on")) {
      //处理事件属性
      let eventName = key.slice(2).toLowerCase();
      //这里需要特殊处理一下如果绑定的事件是change的话,实际上绑定的是input事件,需要换一下名字
      if (eventName === "change") {
        eventName = "input";
      }
      node.addEventListener(eventName, nextVal[key]);
    } else {
      //处理普通属性,比如id,className
      //   node.setAttribute(key, nextVal[key]);
      node[key] = nextVal[key];
    }
  });
}

//获取当前时间

export function getCurrentTime() {
  return performance.now();
}

/**
 * @description 比较两个依赖数组树否相同
 * @param nextDeps 新的依赖项数组
 * @param prevDeps 旧的依赖项数组
 */
export function areHookInputEqual(nextDeps, prevDeps) {
  if (prevDeps === null) return false;
  for (let i = 0; i < prevDeps.length && i < nextDeps.length; i++) {
    if (Object.is(nextDeps[i], prevDeps[i])) {
      continue;
    }

    //任何一项不相等返回false
    return false;
  }
  //全部结束 说明依赖项没变
  return true;
}

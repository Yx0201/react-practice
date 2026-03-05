import scheduleUpdateOnFiber from "../reconciler/ReactFiberWorkLoop";
import { areHookInputEqual } from "../shared/utils";

// 该文件实现一些Hooks

let currentlyRenderingFiber = null; //当前在渲染的fiber
let workInProgressHook = null; //当前正在处理的Hook
let currentHook = null; // 处理完的Hook

/**
 * @description 对当前的fiber已经Hooks进行一个初始化
 * @param wip 接受一个fiber对象
 */
export function renderWithHooks(wip) {
  currentlyRenderingFiber = wip;
  currentlyRenderingFiber.memorizedState = null; //初始化渲染对象的 memorizedState
  workInProgressHook = null; //初始化workInProgress
  currentlyRenderingFiber.updateQueue = []; //存储副作用的依赖项
}

/**
 * @description 这个方法主要是返回一个hook对象,并且让workInProgress始终指向最后一个Hook
 */
function updateWorkInProgressHook() {
  let hook = null; // 这里用来存储最终返回给外部的hook
  const current = currentlyRenderingFiber.alternate; //拿到旧的fiber对象
  if (current) {
    //说明不是第一次渲染,存在旧的fiber
    currentlyRenderingFiber.memorizedState = current.memorizedState;
    if (workInProgressHook) {
      // 说明这个链表上面已经有hook了
      workInProgressHook = hook = workInProgressHook.next;
      currentHook = currentHook.next;
    } else {
      // 说明还没有hook
      workInProgressHook = hook = currentlyRenderingFiber.memorizedState;
      currentHook = current.memorizedState;
    }
  } else {
    // 说明是第一次渲染
    // 直接进行初始化对对象
    hook = {
      memorizedState: null, //存储数据
      next: null, //指向下一个hook
    };
    if (workInProgressHook) {
      // 说明这个链表上面已经有hook了
      workInProgressHook = workInProgressHook.next = hook;
    } else {
      // 说明还没有hook
      workInProgressHook = currentlyRenderingFiber.memorizedState = hook;
    }
  }
  return hook;
}

/**
 * @description 根据用户传入的reducer 计算最新的状态,然后处理一下fiber对象
 * @param fiber 当前正在处理的fiber对象
 * @param hook 当前正在处理的hook
 * @param reducer 用户传入的reducer函数,有可能是没有的
 * @param action  如果没有说明用户调用的是useState,那么传入的状态就是最终的状态,不需要再计算,这个状态可以在action中拿到
 */

function dispatchReducerAction(fiber, hook, reducer, action) {
  //下面的代码可以得到一个最新的状态
  hook.memorizedState = reducer ? reducer(hook.memorizedState) : action;

  //状态更新完毕,该fiber就是旧的fiber了,需要对fiber进行一些处理
  fiber.alternate = { ...fiber };
  //将相邻的fiber节点改为null,不修改相邻的节点
  fiber.sibling = null;
  scheduleUpdateOnFiber(fiber);
}

/**
 * @param initialState 初始化状态
 */
export function useState(initialState) {
  return useReducer(null, initialState);
}

/**
 * @param reducer 改变状态的函数
 * @param  initialState 初始状态
 */
export function useReducer(reducer, initialState) {
  //首先拿到最新的Hook
  const hook = updateWorkInProgressHook();

  if (!currentlyRenderingFiber.alternate) {
    //首次渲染
    hook.memorizedState = initialState; //将当前Hook的memorizedState设置为initialState
  }
  const dispatch = dispatchReducerAction.bind(
    null,
    currentlyRenderingFiber,
    hook,
    reducer,
  );

  return [hook.memorizedState, dispatch];
}

/**
 * @param create 执行的函数
 * @param deps 依赖项
 */
export function useEffect(create, deps) {
  //首先拿到最新的Hook
  const hook = updateWorkInProgressHook();
  let destory = null; //销毁函数

  if (currentHook) {
    //如果存在上一次的Hook,那么就从Hook中获取副作用和依赖项
    const prevEffect = currentHook.memorizedState;
    // 保存上一次的销毁函数
    destory = prevEffect.destory;

    //判断是否有依赖项
    if (deps) {
      // 说明本次也有依赖项
      const prevDeps = prevEffect.deps;

      //进行依赖项比较
      // 说明依赖想没有变化
      if (areHookInputEqual(deps, prevDeps)) return;
    }
  }
  
  //组装副作用
  const effect = { create, deps, destory };
  hook.memorizedState = effect;

  // 需要执行副作用函数
  //推入到updateQueue中

  currentlyRenderingFiber.updateQueue.push(effect)
}

/**
 * @description 这里主要实现调度器
 *
 */
import { peek, pop, push } from "./SchedulerMiniHeap";
import { getCurrentTime } from "../shared/utils";

const taskQueue = []; //任务队列

let taskIdCounter = 1; //任务id计数器

let hasTimeRemaining = true; //是否有剩余时间

const { port1, port2 } = new MessageChannel(); //创建一个MessageChannel对象,用来实现调度器的调度功能

/**
 * @description 主要负责包装一个任务对象,然后放在任务队列中,等待调度器去调度执行
 * @param  callback 需要执行的任务
 *
 */
export function scheduleCallback(callback) {
  // 获取当前时间
  const currentTime = getCurrentTime();
  // 设置任务任务过期时间
  // 实际上每一种任务类型都有对应的过期时间,这里我们简化为所有任务都是统一的时间
  const timeout = -1;

  // 计算过期时间
  const expirationTime = currentTime + timeout;

  // 组装一个任务对象

  const newTask = {
    id: taskIdCounter++, //任务id
    callback, //需要执行的任务
    expirationTime, //过期时间
    shortIndex: expirationTime,
  };
  push(taskQueue, newTask); //把这个任务加入任务队列中
  port1.postMessage(null); // 请求调度产生一个宏任务
}

port2.onmessage = function () {
  const currentTime = getCurrentTime();
  let currentTask = peek(taskQueue); //获取任务队列中的第一个任务

  while (currentTask) {
    //如果档案任务的剩余时间远大于当前时间
    // 并且当前帧的剩余时间也不够了,就不执行了
    if (currentTask.expirationTime > currentTime && !hasTimeRemaining) break;

    //到这里需要执行任务
    const callback = currentTask.callback;
    currentTask.callback = null;

    //执行任务,传入剩余时间
    const taskResult = callback(currentTime - currentTask.expirationTime);

    if (taskResult === undefined) {
      // 这里说明任务已经被执行完成了,需要继续获取任务
      pop(taskQueue);
      currentTask = peek(taskQueue);
    }
  }
};

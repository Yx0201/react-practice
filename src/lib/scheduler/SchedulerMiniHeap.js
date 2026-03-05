/**
 * @description 这里面主要实现最小堆
 *
 */

/**
 * @description 返回任务队列中的第一个任务
 * @param {*} heap 任务队列
 *
 */

export function peek(heap) {
  return heap.length === 0 ? null : heap[0];
}

/**
 * @description 像任务队列中添加一个任务
 * @param {*} heap 任务队列
 * @param {*} task 需要添加的任务
 */
export function push(heap, task) {
  //获取任务队列的长度
  const index = heap.length;

  //先把任务加入队列,此时不一定是合适的位置
  heap.push(task);
  //调整位置
  siftUp(heap, task, index);
}

/**
 * @description 从任务队列中删除堆顶的任务
 * @param  heap 任务队列
 */

export function pop(heap) {
  //队列为空
  if (heap.length === 0) return null;
  //取出堆顶
  const first = heap[0];
  //取出堆底
  const last = heap.pop();

  if (heap.length > 0) {
    //在这里说明有不止一个任务了,需要把堆底的任务放到堆顶,然后进行下沉调整成最小堆
    heap[0] = last;
    siftDown(heap, last, 0);
  }

  //到这里说明堆里面只有一个任务了，直接返回这个任务就好了
  return first;
}

/**
 * @description 向上调整node
 * @param {*} heap 任务队列
 * @param {*} node 需要调整的任务
 * @param {*} i 需要调整的任务在任务队列中的索引
 */

function siftUp(heap, node, i) {
  let index = i;
  while (index > 0) {
    const parentIndex = (index - 1) >> 1; //父节点的索引
    const parent = heap[parentIndex]; //父节点的任务
    if (compare(parent, node) > 0) {
      //如果node比父节点更小就交换位置
      heap[parentIndex] = node;
      heap[index] = parent;
      index = parentIndex;
    } else {
      break; //如果node不比父节点更小了就说明已经调整好了，退出循环
    }
  }
}

/**
 * @description 向下调整node
 * @param {*} heap 任务队列
 * @param {*} node 需要调整的任务(之前的最后一个任务,但是现在在堆顶了)
 * @param {*} i 需要调整的任务在任务队列中的索引
 *
 */
function siftDown(heap, node, i) {
  let index = i;
  const length = heap.length;
  const halfLength = length >> 1; //最后一个非叶子节点的索引

  while (index < halfLength) {
    let leftIndex = (index << 1) + 1; //左子节点的索引
    let rightIndex = leftIndex + 1; //右子节点的索引
    let smallerIndex = leftIndex; //假设左子节点更小

    if (rightIndex < length && compare(heap[leftIndex], heap[rightIndex]) > 0) {
      //如果右子节点更小就更新smallerIndex
      smallerIndex = rightIndex;
    }

    if (compare(node, heap[smallerIndex]) > 0) {
      //如果node比更小的子节点还要大就交换位置
      heap[index] = heap[smallerIndex];
      heap[smallerIndex] = node;
      index = smallerIndex;
    } else {
      break; //如果node不比更小的子节点还要大了就说明已经调整好了，退出循环
    }
  }
}

/**
 * @description 比较函数
 * @param {*} taskP 父节点任务
 * @param {*} taskC 子节点任务
 * @returns 如果taskP比taskC更小就返回一个负数，如果taskP和taskC一样大就返回0，如果taskP比taskC更大就返回一个正数
 */
function compare(taskP, taskC) {
  if (taskP.sortIndex !== taskC.sortIndex) {
    return taskP.sortIndex - taskC.sortIndex;
  } else {
    return taskP.id - taskC.id;
  }
} //比较函数

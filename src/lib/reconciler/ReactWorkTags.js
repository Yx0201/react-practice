/**
 * 不同类型的fiber对应不同的tag的值
 */

export const FunctionComponent = 0; //函数组件
export const ClassComponent = 1; //类组件
export const IndeterminateComponent = 2; //不确定组件
export const HostRoot = 3; //根节点
export const HostComponent = 4; //原生组件
export const HostText = 5; //文本节点
export const Fragment = 6; //Fragment组件
export const Mode = 7; //模式组件
export const ContextConsumer = 8; //Context消费者组件
export const ContextProvider = 9; //Context提供者组件
export const ForwardRef = 10; //ForwardRef组件
export const Profiler = 11; //Profiler组件
export const SuspenseComponent = 12; //Suspense组件
export const MemoComponent = 13; //Memo组件
export const SimpleMemoComponent = 14; //简单Memo组件
// ...还有很多暂时不拓展

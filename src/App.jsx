import { useState, useReducer, useEffect } from "./lib/react/ReactHooks";
import TodoList from "./TodoList";

function App({ id }) {
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useReducer((x) => x + 1, 0);

  useEffect(() => {
    console.log("first 副作用1执行了");
    return function () {
      console.log("副作用1清理");
    };
  }, [num1]);

  useEffect(() => {
    console.log("second 副作用2执行了");
    return () => {
      console.log(" 副作用2清除了");
    };
  }, [num2]);
  return (
    <div className="funCom" id={id}>
      这里是一个函数组件
      <ul>
        <li>1</li>
        <li>2</li>
        <li>3</li>
      </ul>
      <div>
        <button onClick={() => setNum1(num1 - 1)}>-</button>
        <span>useState:</span>
        <span>{num1}</span>
        <button onClick={() => setNum1(num1 + 1)}>+</button>
      </div>
      <div>
        <button onClick={() => setNum2(num2 - 1)}>-</button>
        <span>useReducer:</span>
        <span>{num2}</span>
        <button onClick={() => setNum2(num2 + 1)}>+</button>
      </div>
      <TodoList />
    </div>
  );
}

export default App;

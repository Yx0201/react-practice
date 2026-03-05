import { useState } from "./lib/react/ReactHooks";
import "./todoList.css";

function TodoList() {
  const [val, setVal] = useState("");
  const [list, setList] = useState(["吃饭", "睡觉"]);

  const addList = () => {
    const allList = [...list, val];
    setList(allList);
    setVal("");
  };

  const delItem = (index) => {
    const newList = [...list];
    newList.splice(index, 1);
    setList(newList);
  };

  return (
    <div>
      <input
        type="text"
        value={val}
        placeholder="请输入待办事项"
        onChange={(e) => setVal(e.target.value)}
      />
      <button onClick={addList}>添加</button>
      <div>
        {list.map((item, index) => {
          return (
            <div className="listItem">
              <p key={index}>{item}</p>
              <button onClick={() => delItem(index)}>删除</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TodoList;

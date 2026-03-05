
import App from "./App.jsx";
// import ClassApp from "./ClassApp.jsx";
import ReactDOM from "./lib/react-dom/ReactDom";

// ReactDOM.createRoot(document.getElementById("root")).render(123);
ReactDOM.createRoot(document.getElementById("root")).render(<App id='testId' />);

// ReactDOM.createRoot(document.getElementById("root")).render(<ClassApp id='testId' />);
// ReactDOM.createRoot(document.getElementById("root")).render(<div id='oDiv' className="testaaa">
//   <ul>
//     <li>1</li>
//     <li>2</li>
//     <li>3</li>
//   </ul>
//   纯文字
// </div>);

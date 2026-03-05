function Component(props) {
    this.props = props;
}

Component.prototype.isReactComponent = true; //这个属性是用来区分函数组件和类组件的

export const React = {
    Component
}
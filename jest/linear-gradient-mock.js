const React = require('react');

function LinearGradient(props = {}) {
  const { children, ...rest } = props;
  return React.createElement('LinearGradient', rest, children);
}

LinearGradient.displayName = 'LinearGradient';

module.exports = LinearGradient;
module.exports.LinearGradient = LinearGradient;
module.exports.default = LinearGradient;
module.exports.__esModule = true;

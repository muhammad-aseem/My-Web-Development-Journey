"use strict";

const keypad = document.querySelector("#keypad");
const display = document.querySelector("#display");
const expression = document.querySelector("#expression");

let current = "0";
let storedValue = null;
let operator = null;
let waitingForOperand = false;
let completed = false;

const symbols = { "/": "÷", "*": "×", "-": "−", "+": "+" };

function render() {
  display.textContent = current;
}

function reset() {
  current = "0";
  storedValue = null;
  operator = null;
  waitingForOperand = false;
  completed = false;
  expression.textContent = "";
  render();
}

function enterDigit(digit) {
  if (current === "Error" || completed) reset();

  if (waitingForOperand) {
    current = digit === "." ? "0." : digit;
    waitingForOperand = false;
  } else if (digit === ".") {
    if (!current.includes(".")) current += ".";
  } else {
    current = current === "0" ? digit : current + digit;
  }
  render();
}

function calculate(left, right, operation) {
  switch (operation) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? null : left / right;
    default: return right;
  }
}

function formatResult(value) {
  if (!Number.isFinite(value)) return "Error";
  return String(Number(value.toPrecision(12)));
}

function chooseOperator(nextOperator) {
  if (current === "Error") return;
  const inputValue = Number(current);

  if (operator && !waitingForOperand) {
    const result = calculate(storedValue, inputValue, operator);
    if (result === null) {
      showError();
      return;
    }
    current = formatResult(result);
    storedValue = Number(current);
    render();
  } else if (storedValue === null || completed) {
    storedValue = inputValue;
  }

  operator = nextOperator;
  waitingForOperand = true;
  completed = false;
  expression.textContent = `${current} ${symbols[operator]}`;
}

function equals() {
  if (!operator || storedValue === null || waitingForOperand || current === "Error") return;
  const left = storedValue;
  const right = Number(current);
  const result = calculate(left, right, operator);
  if (result === null) {
    showError();
    return;
  }
  expression.textContent = `${formatResult(left)} ${symbols[operator]} ${formatResult(right)} =`;
  current = formatResult(result);
  storedValue = null;
  operator = null;
  waitingForOperand = true;
  completed = true;
  render();
}

function showError() {
  current = "Error";
  storedValue = null;
  operator = null;
  waitingForOperand = true;
  completed = true;
  expression.textContent = "Cannot divide by zero";
  render();
}

function deleteLast() {
  if (current === "Error" || completed) {
    reset();
    return;
  }
  if (waitingForOperand) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
  render();
}

function changeSign() {
  if (current === "Error") return;
  if (Number(current) !== 0) current = current.startsWith("-") ? current.slice(1) : `-${current}`;
  render();
}

function percent() {
  if (current === "Error") return;
  current = formatResult(Number(current) / 100);
  render();
}

function activateKey(value) {
  if (/^\d$/.test(value) || value === ".") {
    enterDigit(value);
  } else if (Object.hasOwn(symbols, value)) {
    chooseOperator(value);
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "clear") reset();
  else if (button.dataset.action === "delete") deleteLast();
  else if (button.dataset.action === "equals") equals();
  else if (button.dataset.action === "sign") changeSign();
  else if (button.dataset.value === "%") percent();
  else activateKey(button.dataset.value);
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key) || event.key === ".") {
    activateKey(event.key);
  } else if (Object.hasOwn(symbols, event.key)) {
    activateKey(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "Escape" || event.key.toLowerCase() === "c") {
    reset();
  } else if (event.key === "%") {
    percent();
  }
});

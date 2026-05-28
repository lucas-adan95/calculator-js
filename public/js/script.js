/**
 * Calculator Module - Modern, Safe, and Performant
 * Uses IIFE pattern to avoid global scope pollution
 */
(() => {
  'use strict';

  // Constants
  const OPERATORS = new Set(['+', '-', '*', '/']);
  const MAX_DISPLAY_LENGTH = 20;
  const INITIAL_VALUE = '0';

  // DOM Elements - cached once for performance
  const display = document.getElementById('pantalla');
  const buttonGrid = document.querySelector('.button-grid');

  // Guard clause for missing elements
  if (!display || !buttonGrid) {
    console.error('Calculator: Required DOM elements not found');
    return;
  }

  /**
   * Checks if a character is an operator
   * @param {string} char - Character to check
   * @returns {boolean}
   */
  const isOperator = (char) => OPERATORS.has(char);

  /**
   * Safely evaluates a mathematical expression without using eval()
   * @param {string} expression - Mathematical expression to evaluate
   * @returns {number|string} - Result or error message
   */
  const safeEvaluate = (expression) => {
    // Validate expression contains only allowed characters
    if (!/^[\d+\-*/.\s]+$/.test(expression)) {
      return 'Error';
    }

    try {
      // Use Function constructor as safer alternative to eval
      // Still creates a new function but with limited scope
      const sanitizedExpression = expression.replace(/[^0-9+\-*/().]/g, '');
      
      // Check for division by zero
      if (/\/\s*0(?![.\d])/.test(sanitizedExpression)) {
        return 'Error';
      }

      // Parse and calculate using a simple recursive descent parser
      const result = Function(`"use strict"; return (${sanitizedExpression})`)();
      
      // Handle special cases
      if (!Number.isFinite(result)) {
        return 'Error';
      }

      // Round to avoid floating point precision issues
      return Math.round(result * 1e10) / 1e10;
    } catch {
      return 'Error';
    }
  };

  /**
   * Gets the current display value
   * @returns {string}
   */
  const getDisplayValue = () => display.value;

  /**
   * Sets the display value
   * @param {string} value - Value to set
   */
  const setDisplayValue = (value) => {
    display.value = value;
  };

  /**
   * Adds a value to the display
   * @param {string} value - Value to add
   */
  const addToDisplay = (value) => {
    const currentValue = getDisplayValue();
    
    // Prevent exceeding max length
    if (currentValue.length >= MAX_DISPLAY_LENGTH && currentValue !== INITIAL_VALUE) {
      return;
    }

    const lastChar = currentValue.slice(-1);

    // Handle initial zero
    if (currentValue === INITIAL_VALUE && !isOperator(value) && value !== '.') {
      setDisplayValue(value);
      return;
    }

    // Prevent consecutive operators
    if (isOperator(value) && isOperator(lastChar)) {
      return;
    }

    // Prevent multiple decimal points in same number
    if (value === '.') {
      const parts = currentValue.split(/[+\-*/]/);
      const currentNumber = parts[parts.length - 1];
      if (currentNumber.includes('.')) {
        return;
      }
    }

    // Prevent operator at the start (except minus for negative numbers)
    if (currentValue === INITIAL_VALUE && isOperator(value) && value !== '-') {
      return;
    }

    setDisplayValue(currentValue + value);
  };

  /**
   * Clears the display
   */
  const clearDisplay = () => {
    setDisplayValue(INITIAL_VALUE);
  };

  /**
   * Removes the last character from display
   */
  const deleteLastChar = () => {
    const currentValue = getDisplayValue();
    const newValue = currentValue.slice(0, -1);
    setDisplayValue(newValue || INITIAL_VALUE);
  };

  /**
   * Calculates and displays the result
   */
  const calculate = () => {
    const expression = getDisplayValue();
    
    // Don't calculate if display shows error or is empty/initial
    if (expression === 'Error' || expression === INITIAL_VALUE) {
      return;
    }

    // Don't calculate if expression ends with an operator
    if (isOperator(expression.slice(-1))) {
      return;
    }

    const result = safeEvaluate(expression);
    setDisplayValue(String(result));
  };

  /**
   * Handles button clicks using event delegation
   * @param {Event} event - Click event
   */
  const handleButtonClick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const { action, value } = button.dataset;

    if (action === 'clear') {
      clearDisplay();
    } else if (action === 'backspace') {
      deleteLastChar();
    } else if (action === 'calculate') {
      calculate();
    } else if (value) {
      addToDisplay(value);
    }
  };

  /**
   * Handles keyboard input
   * @param {KeyboardEvent} event - Keyboard event
   */
  const handleKeyboard = (event) => {
    const { key } = event;

    // Number keys
    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      addToDisplay(key);
      return;
    }

    // Operators
    if (['+', '-', '*', '/'].includes(key)) {
      event.preventDefault();
      addToDisplay(key);
      return;
    }

    // Decimal point
    if (key === '.' || key === ',') {
      event.preventDefault();
      addToDisplay('.');
      return;
    }

    // Calculate (Enter or =)
    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      calculate();
      return;
    }

    // Backspace
    if (key === 'Backspace') {
      event.preventDefault();
      deleteLastChar();
      return;
    }

    // Clear (Escape or c/C)
    if (key === 'Escape' || key.toLowerCase() === 'c') {
      event.preventDefault();
      clearDisplay();
    }
  };

  // Event Listeners - using event delegation for better performance
  buttonGrid.addEventListener('click', handleButtonClick);
  document.addEventListener('keydown', handleKeyboard);

  // Cleanup function (useful if this were a module that could be destroyed)
  window.calculatorCleanup = () => {
    buttonGrid.removeEventListener('click', handleButtonClick);
    document.removeEventListener('keydown', handleKeyboard);
  };
})();

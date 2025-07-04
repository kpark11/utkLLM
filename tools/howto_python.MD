# Complete Python Tutorial - From Basics to Essentials

Python is a high-level, interpreted programming language known for its simplicity and readability. This comprehensive guide covers everything from installation to advanced concepts, with practical examples and best practices.

## Table of Contents
1. [Installation and Setup](#installation-and-setup)
2. [Virtual Environments](#virtual-environments)
3. [Python Basics](#python-basics)
4. [Data Types and Variables](#data-types-and-variables)
5. [Control Flow](#control-flow)
6. [Functions](#functions)
7. [Data Structures](#data-structures)
8. [Object-Oriented Programming](#object-oriented-programming)
9. [File Handling](#file-handling)
10. [Error Handling](#error-handling)
11. [Modules and Packages](#modules-and-packages)
12. [Popular Libraries](#popular-libraries)
13. [Best Practices](#best-practices)
14. [Projects and Examples](#projects-and-examples)

---

## Installation and Setup

### Installing Python

#### Windows
1. Visit [python.org](https://www.python.org/downloads/)
2. Download the latest Python 3.x version
3. Run the installer with these options:
   - ✅ Add Python to PATH
   - ✅ Install pip
   - ✅ Install for all users (optional)

#### macOS
```bash
# Method 1: Using Homebrew (recommended)
brew install python

# Method 2: Using pyenv (for multiple versions)
brew install pyenv
pyenv install 3.11.0
pyenv global 3.11.0

# Method 3: Download from python.org
```

#### Linux (Ubuntu/Debian)
```bash
# Update package list
sudo apt update

# Install Python 3 and pip
sudo apt install python3 python3-pip python3-venv

# Install development tools
sudo apt install python3-dev build-essential
```

### Verify Installation
```bash
# Check Python version
python --version
# or
python3 --version

# Check pip version
pip --version
# or
pip3 --version
```

### Setting Up Your Development Environment

#### Code Editors/IDEs
- **VS Code:** Free, excellent Python support
- **PyCharm:** Professional Python IDE
- **Sublime Text:** Lightweight with Python plugins
- **Vim/Neovim:** For terminal-based editing

#### VS Code Python Setup
1. Install Python extension by Microsoft
2. Configure Python interpreter: `Ctrl+Shift+P` → "Python: Select Interpreter"
3. Install useful extensions:
   - Python Docstring Generator
   - autopep8 or Black (code formatting)
   - Pylint (linting)

---

## Virtual Environments

Virtual environments are isolated Python environments that allow you to manage dependencies for different projects separately.

### Why Use Virtual Environments?
- **Isolation:** Different projects can use different package versions
- **Clean:** Avoid conflicts between project dependencies
- **Reproducible:** Easy to recreate environments
- **Safe:** Don't pollute global Python installation

### Creating Virtual Environments

#### Using venv (Built-in)
```bash
# Create virtual environment
python -m venv myproject_env

# On Windows
python -m venv myproject_env

# On macOS/Linux
python3 -m venv myproject_env
```

#### Activating Virtual Environment
```bash
# Windows
myproject_env\Scripts\activate

# macOS/Linux
source myproject_env/bin/activate

# You'll see (myproject_env) in your prompt when active
```

#### Deactivating Virtual Environment
```bash
# Any platform
deactivate
```
### Using Virtual Environments in Jupyter Notebook

To use your virtual environment (`venv`) as a kernel in Jupyter Notebook:

1. **Install `ipykernel` in your venv:**
    ```bash
    source myproject_env/bin/activate  # or activate.bat on Windows
    pip install ipykernel
    ```

2. **Add your venv as a Jupyter kernel:**
    ```bash
    python -m ipykernel install --user --name=myproject_env --display-name "Python (myproject_env)"
    ```

3. **Start Jupyter Notebook:**
    ```bash
    jupyter notebook
    ```
    Then select "Python (myproject_env)" as the kernel for your notebook.

> This ensures your notebook uses the packages installed in your virtual environment.

### Managing Dependencies

#### Installing Packages
```bash
# Activate virtual environment first
source myproject_env/bin/activate  # or activate.bat on Windows

# Install packages
pip install requests
pip install numpy pandas matplotlib

# Install specific version
pip install django==4.2.0

# Install from requirements file
pip install -r requirements.txt
```

#### Creating Requirements File
```bash
# Generate requirements.txt
pip freeze > requirements.txt

# Example requirements.txt content:
# requests==2.31.0
# numpy==1.24.3
# pandas==2.0.3
# matplotlib==3.7.1
```

#### Project Structure with Virtual Environment
```
myproject/
├── myproject_env/          # Virtual environment (don't commit to git)
├── src/                    # Source code
│   ├── __init__.py
│   ├── main.py
│   └── utils.py
├── tests/                  # Test files
├── requirements.txt        # Dependencies
├── README.md
└── .gitignore             # Include myproject_env/
```

### Alternative: Using pipenv
```bash
# Install pipenv
pip install pipenv

# Create virtual environment and install dependencies
pipenv install requests numpy

# Activate shell
pipenv shell

# Install dev dependencies
pipenv install pytest --dev

# Generate requirements
pipenv requirements > requirements.txt
```

---

## Python Basics

### Your First Python Program

```python
# hello.py
print("Hello, World!")

# Variables
name = "Alice"
age = 25
print(f"Hello, {name}! You are {age} years old.")
```

### Running Python Code

#### Interactive Mode (Python REPL)
```bash
# Start Python interpreter
python
# or
python3

# In the interpreter:
>>> print("Hello, World!")
Hello, World!
>>> 2 + 3
5
>>> exit()
```

#### Running Scripts
```bash
# Run Python file
python hello.py

# Make script executable (Unix/macOS)
chmod +x hello.py
./hello.py  # Add #!/usr/bin/env python3 at top of file
```

### Comments and Documentation

```python
# Single line comment

"""
Multi-line comment
or docstring
"""

def greet(name):
    """
    Greets a person by name.
    
    Args:
        name (str): The person's name
        
    Returns:
        str: A greeting message
    """
    return f"Hello, {name}!"
```

---

## Data Types and Variables

### Basic Data Types

#### Numbers
```python
# Integers
age = 25
year = 2024

# Floats
price = 19.99
temperature = -5.5

# Complex numbers
complex_num = 3 + 4j

# Operations
result = 10 + 5      # 15
result = 10 - 3      # 7
result = 10 * 2      # 20
result = 10 / 3      # 3.333...
result = 10 // 3     # 3 (floor division)
result = 10 % 3      # 1 (modulo)
result = 10 ** 2     # 100 (exponentiation)
```

#### Strings
```python
# String creation
name = "Alice"
message = 'Hello, World!'
multiline = """This is a
multi-line string"""

# String operations
full_name = "Alice" + " " + "Johnson"  # Concatenation
repeated = "Ha" * 3                     # "HaHaHa"

# String methods
text = "  Hello, World!  "
print(text.strip())           # "Hello, World!"
print(text.upper())           # "  HELLO, WORLD!  "
print(text.lower())           # "  hello, world!  "
print(text.replace("World", "Python"))  # "  Hello, Python!  "

# String formatting
name = "Alice"
age = 25

# f-strings (Python 3.6+)
message = f"Hello, {name}! You are {age} years old."

# .format() method
message = "Hello, {}! You are {} years old.".format(name, age)

# % formatting (older style)
message = "Hello, %s! You are %d years old." % (name, age)
```

#### Booleans
```python
is_student = True
is_working = False

# Boolean operations
result = True and False   # False
result = True or False    # True
result = not True         # False

# Comparison operators
result = 5 > 3           # True
result = 5 < 3           # False
result = 5 == 5          # True
result = 5 != 3          # True
result = 5 >= 5          # True
result = 5 <= 4          # False
```

### Variables and Assignment

```python
# Variable assignment
x = 10
y = 20

# Multiple assignment
a, b, c = 1, 2, 3

# Swapping variables
a, b = b, a

# Constants (by convention, use uppercase)
PI = 3.14159
MAX_SIZE = 100

# Type checking
print(type(x))          # <class 'int'>
print(isinstance(x, int))  # True
```

---

## Control Flow

### Conditional Statements

```python
# if-elif-else
age = 18

if age >= 18:
    print("You are an adult")
elif age >= 13:
    print("You are a teenager")
else:
    print("You are a child")

# Ternary operator
status = "adult" if age >= 18 else "minor"

# Multiple conditions
temperature = 25
weather = "sunny"

if temperature > 20 and weather == "sunny":
    print("Perfect day for a picnic!")
elif temperature > 20 or weather == "sunny":
    print("It's a nice day!")
else:
    print("Stay indoors!")
```

### Loops

#### For Loops
```python
# Loop over a range
for i in range(5):
    print(i)  # 0, 1, 2, 3, 4

# Loop over a range with start, stop, step
for i in range(1, 10, 2):
    print(i)  # 1, 3, 5, 7, 9

# Loop over a list
fruits = ["apple", "banana", "orange"]
for fruit in fruits:
    print(fruit)

# Loop with index
for i, fruit in enumerate(fruits):
    print(f"{i}: {fruit}")

# Loop over dictionary
person = {"name": "Alice", "age": 25, "city": "New York"}
for key, value in person.items():
    print(f"{key}: {value}")
```

#### While Loops
```python
# Basic while loop
count = 0
while count < 5:
    print(count)
    count += 1

# While loop with condition
user_input = ""
while user_input != "quit":
    user_input = input("Enter 'quit' to exit: ")
    print(f"You entered: {user_input}")
```

#### Loop Control
```python
# Break and continue
for i in range(10):
    if i == 3:
        continue  # Skip this iteration
    if i == 7:
        break     # Exit the loop
    print(i)      # 0, 1, 2, 4, 5, 6

# Else clause with loops
for i in range(5):
    if i == 10:
        break
else:
    print("Loop completed without break")  # This will execute
```

---

## Functions

### Defining Functions

```python
# Basic function
def greet(name):
    """Greets a person by name."""
    return f"Hello, {name}!"

# Function with multiple parameters
def add(a, b):
    """Adds two numbers."""
    return a + b

# Function with default parameters
def greet_with_title(name, title="Mr."):
    """Greets a person with a title."""
    return f"Hello, {title} {name}!"

# Function with variable arguments
def sum_all(*args):
    """Sums all arguments."""
    return sum(args)

# Function with keyword arguments
def create_profile(**kwargs):
    """Creates a user profile."""
    profile = {}
    for key, value in kwargs.items():
        profile[key] = value
    return profile

# Using the functions
print(greet("Alice"))                           # Hello, Alice!
print(add(5, 3))                               # 8
print(greet_with_title("Smith"))               # Hello, Mr. Smith!
print(greet_with_title("Johnson", "Dr."))      # Hello, Dr. Johnson!
print(sum_all(1, 2, 3, 4, 5))                 # 15
print(create_profile(name="Alice", age=25))    # {'name': 'Alice', 'age': 25}
```

### Advanced Function Concepts

#### Lambda Functions
```python
# Lambda function (anonymous function)
square = lambda x: x ** 2
print(square(5))  # 25

# Lambda with multiple arguments
multiply = lambda x, y: x * y
print(multiply(3, 4))  # 12

# Lambda in higher-order functions
numbers = [1, 2, 3, 4, 5]
squared = list(map(lambda x: x ** 2, numbers))
print(squared)  # [1, 4, 9, 16, 25]

even_numbers = list(filter(lambda x: x % 2 == 0, numbers))
print(even_numbers)  # [2, 4]
```

#### Decorators
```python
# Simple decorator
def my_decorator(func):
    def wrapper():
        print("Something is happening before the function is called.")
        func()
        print("Something is happening after the function is called.")
    return wrapper

@my_decorator
def say_hello():
    print("Hello!")

say_hello()

# Decorator with arguments
def repeat(times):
    def decorator(func):
        def wrapper(*args, **kwargs):
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def greet(name):
    print(f"Hello, {name}!")

greet("Alice")  # Prints 3 times
```

---

## Data Structures

### Lists

```python
# Creating lists
fruits = ["apple", "banana", "orange"]
numbers = [1, 2, 3, 4, 5]
mixed = [1, "hello", 3.14, True]

# List operations
fruits.append("grape")           # Add to end
fruits.insert(1, "kiwi")         # Insert at index
fruits.remove("banana")          # Remove first occurrence
last_fruit = fruits.pop()        # Remove and return last item
fruits.extend(["mango", "pear"]) # Add multiple items

# List slicing
print(numbers[0])        # First item: 1
print(numbers[-1])       # Last item: 5
print(numbers[1:4])      # Items 1 to 3: [2, 3, 4]
print(numbers[:3])       # First 3 items: [1, 2, 3]
print(numbers[2:])       # From index 2 to end: [3, 4, 5]
print(numbers[::-1])     # Reverse: [5, 4, 3, 2, 1]

# List comprehensions
squares = [x ** 2 for x in range(1, 6)]        # [1, 4, 9, 16, 25]
evens = [x for x in range(1, 11) if x % 2 == 0]  # [2, 4, 6, 8, 10]
```

### Tuples

```python
# Creating tuples
point = (3, 4)
person = ("Alice", 25, "Engineer")
single_item = (42,)  # Note the comma

# Tuple unpacking
x, y = point
name, age, job = person

# Tuples are immutable
# point[0] = 5  # This would raise an error

# Named tuples
from collections import namedtuple
Point = namedtuple('Point', ['x', 'y'])
p = Point(3, 4)
print(p.x, p.y)  # 3 4
```

### Dictionaries

```python
# Creating dictionaries
person = {
    "name": "Alice",
    "age": 25,
    "city": "New York"
}

# Dictionary operations
person["job"] = "Engineer"           # Add/update
age = person.get("age")              # Get value
age = person.get("height", 0)        # Get with default
del person["city"]                   # Delete key
keys = person.keys()                 # Get keys
values = person.values()             # Get values
items = person.items()               # Get key-value pairs

# Dictionary comprehensions
squares = {x: x ** 2 for x in range(1, 6)}  # {1: 1, 2: 4, 3: 9, 4: 16, 5: 25}
```

### Sets

```python
# Creating sets
fruits = {"apple", "banana", "orange"}
numbers = set([1, 2, 3, 4, 5])

# Set operations
fruits.add("grape")                    # Add item
fruits.remove("banana")                # Remove item (raises error if not found)
fruits.discard("kiwi")                 # Remove item (no error if not found)

# Set mathematics
set1 = {1, 2, 3, 4}
set2 = {3, 4, 5, 6}

union = set1 | set2              # {1, 2, 3, 4, 5, 6}
intersection = set1 & set2       # {3, 4}
difference = set1 - set2         # {1, 2}
symmetric_diff = set1 ^ set2     # {1, 2, 5, 6}
```

---

## Object-Oriented Programming

### Classes and Objects

```python
# Basic class
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age
    
    def greet(self):
        return f"Hello, I'm {self.name} and I'm {self.age} years old."
    
    def have_birthday(self):
        self.age += 1
        print(f"Happy birthday! {self.name} is now {self.age} years old.")

# Creating objects
person1 = Person("Alice", 25)
person2 = Person("Bob", 30)

print(person1.greet())  # Hello, I'm Alice and I'm 25 years old.
person1.have_birthday()  # Happy birthday! Alice is now 26 years old.
```

### Inheritance

```python
# Base class
class Animal:
    def __init__(self, name, species):
        self.name = name
        self.species = species
    
    def speak(self):
        return f"{self.name} makes a sound."
    
    def info(self):
        return f"{self.name} is a {self.species}."

# Derived class
class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name, "Dog")
        self.breed = breed
    
    def speak(self):  # Method overriding
        return f"{self.name} barks!"
    
    def fetch(self):
        return f"{self.name} fetches the ball!"

class Cat(Animal):
    def __init__(self, name, color):
        super().__init__(name, "Cat")
        self.color = color
    
    def speak(self):  # Method overriding
        return f"{self.name} meows!"
    
    def climb(self):
        return f"{self.name} climbs the tree!"

# Using inheritance
dog = Dog("Buddy", "Golden Retriever")
cat = Cat("Whiskers", "Orange")

print(dog.speak())   # Buddy barks!
print(dog.fetch())   # Buddy fetches the ball!
print(cat.speak())   # Whiskers meows!
print(cat.climb())   # Whiskers climbs the tree!
```

### Class Methods and Static Methods

```python
class MathUtils:
    pi = 3.14159
    
    def __init__(self, value):
        self.value = value
    
    @classmethod
    def create_from_string(cls, string_value):
        """Alternative constructor"""
        return cls(float(string_value))
    
    @staticmethod
    def add(a, b):
        """Static method - doesn't need class or instance"""
        return a + b
    
    def circle_area(self):
        """Instance method"""
        return self.pi * (self.value ** 2)

# Using class methods and static methods
math1 = MathUtils(5)
math2 = MathUtils.create_from_string("3.5")

print(MathUtils.add(10, 20))    # 30
print(math1.circle_area())      # 78.53975
```

### Properties and Encapsulation

```python
class BankAccount:
    def __init__(self, initial_balance=0):
        self._balance = initial_balance  # Protected attribute
    
    @property
    def balance(self):
        """Getter for balance"""
        return self._balance
    
    @balance.setter
    def balance(self, value):
        """Setter for balance"""
        if value < 0:
            raise ValueError("Balance cannot be negative")
        self._balance = value
    
    def deposit(self, amount):
        if amount > 0:
            self._balance += amount
            return True
        return False
    
    def withdraw(self, amount):
        if 0 < amount <= self._balance:
            self._balance -= amount
            return True
        return False

# Using properties
account = BankAccount(100)
print(account.balance)  # 100
account.deposit(50)
print(account.balance)  # 150
account.withdraw(30)
print(account.balance)  # 120
```

---

## File Handling

### Reading Files

```python
# Reading entire file
with open("data.txt", "r") as file:
    content = file.read()
    print(content)

# Reading line by line
with open("data.txt", "r") as file:
    for line in file:
        print(line.strip())  # strip() removes newline characters

# Reading all lines into a list
with open("data.txt", "r") as file:
    lines = file.readlines()
    for line in lines:
        print(line.strip())

# Reading with error handling
try:
    with open("data.txt", "r") as file:
        content = file.read()
        print(content)
except FileNotFoundError:
    print("File not found!")
except IOError:
    print("Error reading file!")
```

### Writing Files

```python
# Writing to file (overwrites existing content)
with open("output.txt", "w") as file:
    file.write("Hello, World!\n")
    file.write("This is a new line.\n")

# Appending to file
with open("output.txt", "a") as file:
    file.write("This line is appended.\n")

# Writing multiple lines
lines = ["First line\n", "Second line\n", "Third line\n"]
with open("output.txt", "w") as file:
    file.writelines(lines)

# Writing data structures
import json

data = {
    "name": "Alice",
    "age": 25,
    "city": "New York"
}

# Write JSON
with open("data.json", "w") as file:
    json.dump(data, file, indent=2)

# Read JSON
with open("data.json", "r") as file:
    loaded_data = json.load(file)
    print(loaded_data)
```

### Working with CSV Files

```python
import csv

# Writing CSV
data = [
    ["Name", "Age", "City"],
    ["Alice", 25, "New York"],
    ["Bob", 30, "Los Angeles"],
    ["Charlie", 35, "Chicago"]
]

with open("people.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerows(data)

# Reading CSV
with open("people.csv", "r") as file:
    reader = csv.reader(file)
    for row in reader:
        print(row)

# Reading CSV with headers
with open("people.csv", "r") as file:
    reader = csv.DictReader(file)
    for row in reader:
        print(f"Name: {row['Name']}, Age: {row['Age']}, City: {row['City']}")
```

---

## Error Handling

### Try-Except Blocks

```python
# Basic try-except
try:
    result = 10 / 0
except ZeroDivisionError:
    print("Cannot divide by zero!")

# Multiple exceptions
try:
    number = int(input("Enter a number: "))
    result = 10 / number
except ValueError:
    print("Invalid input! Please enter a number.")
except ZeroDivisionError:
    print("Cannot divide by zero!")

# Catching multiple exceptions
try:
    # Some risky operation
    pass
except (ValueError, TypeError) as e:
    print(f"Error occurred: {e}")

# Catching all exceptions
try:
    # Some risky operation
    pass
except Exception as e:
    print(f"An error occurred: {e}")
```

### Finally and Else

```python
# Try-except-else-finally
def divide_numbers(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero!")
        return None
    else:
        # Executes if no exception occurred
        print("Division successful!")
        return result
    finally:
        # Always executes
        print("Function execution completed.")

# Using the function
result = divide_numbers(10, 2)  # Division successful! Function execution completed.
result = divide_numbers(10, 0)  # Cannot divide by zero! Function execution completed.
```

### Custom Exceptions

```python
# Creating custom exception
class CustomError(Exception):
    """A custom exception class"""
    def __init__(self, message, error_code=None):
        self.message = message
        self.error_code = error_code
        super().__init__(self.message)

class ValidationError(CustomError):
    """Exception for validation errors"""
    pass

# Using custom exceptions
def validate_age(age):
    if not isinstance(age, int):
        raise ValidationError("Age must be an integer", error_code="TYPE_ERROR")
    if age < 0:
        raise ValidationError("Age cannot be negative", error_code="VALUE_ERROR")
    if age > 150:
        raise ValidationError("Age seems unrealistic", error_code="RANGE_ERROR")
    return True

# Testing custom exceptions
try:
    validate_age(-5)
except ValidationError as e:
    print(f"Validation error: {e.message} (Code: {e.error_code})")
```

---

## Modules and Packages

### Creating Modules

```python
# math_utils.py
def add(a, b):
    """Add two numbers"""
    return a + b

def multiply(a, b):
    """Multiply two numbers"""
    return a * b

def factorial(n):
    """Calculate factorial of n"""
    if n <= 1:
        return 1
    return n * factorial(n - 1)

# Constants
PI = 3.14159
E = 2.71828
```

### Using Modules

```python
# Importing entire module
import math_utils

result = math_utils.add(5, 3)
print(result)  # 8

# Importing specific functions
from math_utils import add, multiply

result = add(5, 3)
print(result)  # 8

# Importing with alias
import math_utils as mu

result = mu.multiply(4, 6)
print(result)  # 24

# Importing all (not recommended)
from math_utils import *

result = factorial(5)
print(result)  # 120
```

### Creating Packages

```python
# Package structure:
# mypackage/
# ├── __init__.py
# ├── math_utils.py
# ├── string_utils.py
# └── subpackage/
#     ├── __init__.py
#     └── advanced_math.py

# mypackage/__init__.py

from .math_utils import add, multiply
from .string_utils import capitalize_words

__version__ = "1.0.0"
__all__ = ['add', 'multiply', 'capitalize_words']

# mypackage/string_utils.py
def capitalize_words(text):
    """Capitalize each word in a string"""
    return ' '.join(word.capitalize() for word in text.split())

def reverse_string(text):
    """Reverse a string"""
    return text[::-1]

# Using the package
from mypackage import add, capitalize_words
import mypackage.string_utils as su

result = add(5, 3)
text = capitalize_words("hello world")
reversed_text = su.reverse_string("hello")
```

---

## Popular Libraries

### Standard Library Essentials

```python
# datetime - Working with dates and times
from datetime import datetime, timedelta

now = datetime.now()
print(now)  # 2024-01-15 14:30:45.123456

# Formatting dates
formatted = now.strftime("%Y-%m-%d %H:%M:%S")
print(formatted)  # 2024-01-15 14:30:45

# Date arithmetic
tomorrow = now + timedelta(days=1)
print(tomorrow)

# random - Generate random numbers
import random

random_number = random.randint(1, 10)      # Random integer between 1 and 10
random_float = random.random()             # Random float between 0 and 1
random_choice = random.choice(['a', 'b', 'c'])  # Random choice from list

# os - Operating system interface
import os

current_dir = os.getcwd()                  # Get current directory
os.makedirs('new_folder', exist_ok=True)   # Create directory
file_list = os.listdir('.')               # List files in directory

# sys - System-specific parameters
import sys

print(sys.version)                         # Python version
print(sys.argv)                           # Command line arguments
sys.exit(0)                               # Exit program
```

### External Libraries

#### NumPy - Numerical Computing
NumPy is the fundamental package for scientific computing in Python. It provides support for large, multi-dimensional arrays and matrices, along with mathematical functions to operate on these arrays.

```python
# Install: pip install numpy
import numpy as np

# Creating arrays
arr1 = np.array([1, 2, 3, 4, 5])
arr2 = np.array([[1, 2, 3], [4, 5, 6]])

# Array properties
print(arr1.shape)        # (5,)
print(arr2.shape)        # (2, 3)
print(arr1.dtype)        # int64
print(arr2.ndim)         # 2

# Array creation functions
zeros = np.zeros((3, 4))           # 3x4 array of zeros
ones = np.ones((2, 3))             # 2x3 array of ones
identity = np.eye(4)               # 4x4 identity matrix
range_arr = np.arange(0, 10, 2)    # [0, 2, 4, 6, 8]
linspace = np.linspace(0, 1, 5)    # [0, 0.25, 0.5, 0.75, 1]

# Mathematical operations
arr = np.array([1, 2, 3, 4, 5])
print(arr + 10)          # [11 12 13 14 15]
print(arr * 2)           # [2 4 6 8 10]
print(np.sqrt(arr))      # [1. 1.414 1.732 2. 2.236]
print(np.sum(arr))       # 15
print(np.mean(arr))      # 3.0
print(np.std(arr))       # 1.58

# Array indexing and slicing
matrix = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print(matrix[1, 2])      # 6
print(matrix[:, 1])      # [2 5 8]
print(matrix[0:2, 1:3])  # [[2 3] [5 6]]

# Boolean indexing
arr = np.array([1, 2, 3, 4, 5])
print(arr[arr > 3])      # [4 5]

# Random numbers
np.random.seed(42)
random_arr = np.random.random((3, 3))      # 3x3 random array
normal_arr = np.random.normal(0, 1, 100)   # 100 random numbers from normal distribution
```

#### pandas - Data Analysis and Manipulation
Pandas is a powerful data manipulation and analysis library. It provides data structures like DataFrame and Series, making it easy to work with structured data.

```python
# Install: pip install pandas
import pandas as pd
import numpy as np

# Creating DataFrames
data = {
    'Name': ['Alice', 'Bob', 'Charlie', 'Diana'],
    'Age': [25, 30, 35, 28],
    'City': ['New York', 'Los Angeles', 'Chicago', 'Houston'],
    'Salary': [50000, 60000, 70000, 55000]
}
df = pd.DataFrame(data)

# Basic information
print(df.head())                    # First 5 rows
print(df.tail())                    # Last 5 rows
print(df.info())                    # DataFrame info
print(df.describe())                # Statistical summary
print(df.shape)                     # (4, 4)
print(df.columns)                   # Column names

# Data selection
print(df['Name'])                   # Select column
print(df[['Name', 'Age']])          # Select multiple columns
print(df.loc[0])                    # Select row by index
print(df.iloc[0:2])                 # Select rows by position

# Filtering data
high_salary = df[df['Salary'] > 55000]
young_people = df[df['Age'] < 30]
ny_or_la = df[df['City'].isin(['New York', 'Los Angeles'])]

# Data manipulation
df['Age_Group'] = df['Age'].apply(lambda x: 'Young' if x < 30 else 'Adult')
df['Salary_K'] = df['Salary'] / 1000

# Grouping and aggregation
city_stats = df.groupby('City')['Salary'].agg(['mean', 'count'])
age_groups = df.groupby('Age_Group')['Salary'].mean()

# Sorting
df_sorted = df.sort_values('Salary', ascending=False)
df_multi_sort = df.sort_values(['Age', 'Salary'])

# Handling missing data
df_with_na = df.copy()
df_with_na.loc[1, 'Salary'] = np.nan
print(df_with_na.isnull().sum())    # Count missing values
df_filled = df_with_na.fillna(df_with_na['Salary'].mean())

# Reading and writing files
df.to_csv('employees.csv', index=False)
df_loaded = pd.read_csv('employees.csv')

# Excel files
df.to_excel('employees.xlsx', index=False)
df_excel = pd.read_excel('employees.xlsx')

# JSON files
df.to_json('employees.json', orient='records')
df_json = pd.read_json('employees.json')

# Working with dates
dates = pd.date_range('2024-01-01', periods=10, freq='D')
df_dates = pd.DataFrame({'date': dates, 'value': np.random.randn(10)})
df_dates['year'] = df_dates['date'].dt.year
df_dates['month'] = df_dates['date'].dt.month
```

#### matplotlib - Data Visualization
Matplotlib is a comprehensive library for creating static, animated, and interactive visualizations in Python.

```python
# Install: pip install matplotlib
import matplotlib.pyplot as plt
import numpy as np

# Basic plotting
x = np.linspace(0, 10, 100)
y = np.sin(x)

plt.figure(figsize=(10, 6))
plt.plot(x, y, label='sin(x)')
plt.xlabel('X values')
plt.ylabel('Y values')
plt.title('Sine Wave')
plt.legend()
plt.grid(True)
plt.show()

# Multiple plots
fig, axes = plt.subplots(2, 2, figsize=(12, 10))

# Line plot
axes[0, 0].plot(x, np.sin(x))
axes[0, 0].set_title('Sine Wave')

# Scatter plot
axes[0, 1].scatter(np.random.randn(100), np.random.randn(100))
axes[0, 1].set_title('Scatter Plot')

# Bar chart
categories = ['A', 'B', 'C', 'D']
values = [23, 45, 56, 78]
axes[1, 0].bar(categories, values)
axes[1, 0].set_title('Bar Chart')

# Histogram
data = np.random.normal(100, 15, 1000)
axes[1, 1].hist(data, bins=30, alpha=0.7)
axes[1, 1].set_title('Histogram')

plt.tight_layout()
plt.show()

# Customization
plt.figure(figsize=(10, 6))
plt.plot(x, np.sin(x), color='blue', linewidth=2, linestyle='--', marker='o', markersize=3)
plt.fill_between(x, np.sin(x), alpha=0.3)
plt.xlim(0, 10)
plt.ylim(-1.5, 1.5)
plt.title('Customized Plot', fontsize=16, fontweight='bold')
plt.xlabel('X axis', fontsize=12)
plt.ylabel('Y axis', fontsize=12)
plt.show()
```

#### seaborn - Statistical Data Visualization
Seaborn is a statistical data visualization library based on matplotlib. It provides a high-level interface for drawing attractive statistical graphics.

```python
# Install: pip install seaborn
import seaborn as sns
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

# Set style
sns.set_style("whitegrid")

# Create sample data
np.random.seed(42)
data = pd.DataFrame({
    'x': np.random.randn(100),
    'y': np.random.randn(100),
    'category': np.random.choice(['A', 'B', 'C'], 100)
})

# Scatter plot with categories
plt.figure(figsize=(10, 6))
sns.scatterplot(data=data, x='x', y='y', hue='category', size='category')
plt.title('Scatter Plot with Categories')
plt.show()

# Distribution plots
fig, axes = plt.subplots(2, 2, figsize=(12, 10))

# Histogram
sns.histplot(data['x'], ax=axes[0, 0], kde=True)
axes[0, 0].set_title('Histogram with KDE')

# Box plot
sns.boxplot(data=data, x='category', y='x', ax=axes[0, 1])
axes[0, 1].set_title('Box Plot')

# Violin plot
sns.violinplot(data=data, x='category', y='y', ax=axes[1, 0])
axes[1, 0].set_title('Violin Plot')

# Heatmap
correlation_matrix = data[['x', 'y']].corr()
sns.heatmap(correlation_matrix, annot=True, cmap='coolwarm', ax=axes[1, 1])
axes[1, 1].set_title('Correlation Heatmap')

plt.tight_layout()
plt.show()

# Using built-in datasets
tips = sns.load_dataset('tips')
print(tips.head())

# Pairplot
sns.pairplot(tips, hue='sex')
plt.show()

# Regression plot
plt.figure(figsize=(8, 6))
sns.regplot(data=tips, x='total_bill', y='tip')
plt.title('Regression Plot: Total Bill vs Tip')
plt.show()
```

#### scikit-learn - Machine Learning
Scikit-learn is a machine learning library that provides simple and efficient tools for data mining and data analysis.

```python
# Install: pip install scikit-learn
from sklearn.datasets import load_iris, make_classification
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.metrics import accuracy_score, classification_report, mean_squared_error
from sklearn.preprocessing import StandardScaler
import pandas as pd
import numpy as np

# Load sample dataset
iris = load_iris()
X, y = iris.data, iris.target

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

# Classification example
classifier = RandomForestClassifier(n_estimators=100, random_state=42)
classifier.fit(X_train, y_train)
y_pred = classifier.predict(X_test)

print(f"Accuracy: {accuracy_score(y_test, y_pred):.3f}")
print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=iris.target_names))

# Feature importance
feature_importance = pd.DataFrame({
    'feature': iris.feature_names,
    'importance': classifier.feature_importances_
}).sort_values('importance', ascending=False)
print("\nFeature Importance:")
print(feature_importance)

# Regression example
X_reg, y_reg = make_classification(n_samples=100, n_features=1, n_informative=1, 
                                   n_redundant=0, n_clusters_per_class=1, random_state=42)
X_reg = X_reg.reshape(-1, 1)
y_reg = y_reg + np.random.normal(0, 0.1, len(y_reg))  # Add noise

X_train_reg, X_test_reg, y_train_reg, y_test_reg = train_test_split(X_reg, y_reg, test_size=0.3, random_state=42)

regressor = LinearRegression()
regressor.fit(X_train_reg, y_train_reg)
y_pred_reg = regressor.predict(X_test_reg)

print(f"\nRegression MSE: {mean_squared_error(y_test_reg, y_pred_reg):.3f}")

# Data preprocessing
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
print(f"\nOriginal data mean: {X.mean(axis=0)}")
print(f"Scaled data mean: {X_scaled.mean(axis=0)}")
```

#### requests - HTTP Library
Requests is a simple, elegant HTTP library for Python, built for human beings.

```python
# Install: pip install requests
import requests
import json

# Basic GET request
response = requests.get('https://api.github.com/users/octocat')
if response.status_code == 200:
    data = response.json()
    print(f"User: {data['name']}")
    print(f"Public repos: {data['public_repos']}")
else:
    print(f"Error: {response.status_code}")

# GET with parameters
params = {'q': 'python', 'sort': 'stars'}
response = requests.get('https://api.github.com/search/repositories', params=params)
repos = response.json()['items'][:5]
for repo in repos:
    print(f"{repo['name']}: {repo['stargazers_count']} stars")

# POST request
data = {'title': 'Test Post', 'body': 'This is a test', 'userId': 1}
response = requests.post('https://jsonplaceholder.typicode.com/posts', json=data)
print(f"Created post with ID: {response.json()['id']}")

# Headers and authentication
headers = {'Authorization': 'Bearer YOUR_TOKEN'}
response = requests.get('https://api.example.com/data', headers=headers)

# Session for persistent connections
session = requests.Session()
session.headers.update({'User-Agent': 'MyApp/1.0'})
response = session.get('https://api.example.com/data')

# Error handling
try:
    response = requests.get('https://api.example.com/data', timeout=5)
    response.raise_for_status()  # Raises HTTPError for bad responses
    data = response.json()
except requests.exceptions.RequestException as e:
    print(f"Request failed: {e}")
```

#### Beautiful Soup - Web Scraping
Beautiful Soup is a library for parsing HTML and XML documents, commonly used for web scraping.

```python
# Install: pip install beautifulsoup4 requests
from bs4 import BeautifulSoup
import requests

# Parse HTML
html = """
<html>
<head><title>Sample Page</title></head>
<body>
    <h1>Main Title</h1>
    <p class="intro">Introduction paragraph</p>
    <div id="content">
        <p>First paragraph</p>
        <p>Second paragraph</p>
        <ul>
            <li>Item 1</li>
            <li>Item 2</li>
        </ul>
    </div>
</body>
</html>
"""

soup = BeautifulSoup(html, 'html.parser')

# Find elements
title = soup.find('title').text
print(f"Title: {title}")

# Find by tag
h1 = soup.find('h1').text
print(f"H1: {h1}")

# Find by class
intro = soup.find('p', class_='intro').text
print(f"Intro: {intro}")

# Find by ID
content = soup.find('div', id='content')
paragraphs = content.find_all('p')
for p in paragraphs:
    print(f"Paragraph: {p.text}")

# Find list items
items = soup.find_all('li')
for item in items:
    print(f"Item: {item.text}")

# Web scraping example
def scrape_quotes():
    url = 'http://quotes.toscrape.com'
    response = requests.get(url)
    soup = BeautifulSoup(response.content, 'html.parser')
    
    quotes = []
    for quote in soup.find_all('div', class_='quote'):
        text = quote.find('span', class_='text').text
        author = quote.find('small', class_='author').text
        tags = [tag.text for tag in quote.find_all('a', class_='tag')]
        quotes.append({'text': text, 'author': author, 'tags': tags})
    
    return quotes

# Note: Be respectful when scraping - check robots.txt and rate limit requests
```

#### Jupyter Notebook Integration
Many of these libraries work seamlessly with Jupyter notebooks for interactive data analysis and visualization.

```python
# Jupyter magic commands
%matplotlib inline          # Display plots inline
%load_ext autoreload        # Auto-reload modules
%autoreload 2

# IPython display
from IPython.display import display, HTML, Image
display(HTML('<h2>My Analysis</h2>'))

# Progress bars
from tqdm import tqdm
for i in tqdm(range(100)):
    # Your processing here
    pass
```

### Installing and Managing Packages

```bash
# Install individual packages
pip install numpy pandas matplotlib seaborn scikit-learn requests beautifulsoup4

# Install from requirements file
echo "numpy>=1.21.0
pandas>=1.3.0
matplotlib>=3.5.0
seaborn>=0.11.0
scikit-learn>=1.0.0
requests>=2.25.0
beautifulsoup4>=4.9.0
jupyter>=1.0.0" > requirements.txt

pip install -r requirements.txt

# Install in virtual environment
python -m venv data_science_env
source data_science_env/bin/activate  # On Windows: data_science_env\Scripts\activate
pip install -r requirements.txt
```

### Quick Start Data Science Stack

```python
# Complete data science workflow example
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

# Load data
df = pd.read_csv('your_data.csv')

# Explore data
print(df.head())
print(df.info())
print(df.describe())

# Visualize data
plt.figure(figsize=(12, 8))
sns.pairplot(df, hue='target_column')
plt.show()

# Prepare data
X = df.drop('target_column', axis=1)
y = df['target_column']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate model
y_pred = model.predict(X_test)
print(f"Accuracy: {accuracy_score(y_test, y_pred):.3f}")
print(classification_report(y_test, y_pred))

# Feature importance
feature_importance = pd.DataFrame({
    'feature': X.columns,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

plt.figure(figsize=(10, 6))
sns.barplot(data=feature_importance.head(10), x='importance', y='feature')
plt.title('Top 10 Most Important Features')
plt.show()
```

---

## Best Practices

### Code Style and PEP 8

```python
# Good: Use descriptive variable names
user_age = 25
total_price = 99.99

# Bad: Use cryptic names
ua = 25
tp = 99.99

# Good: Use snake_case for variables and functions
def calculate_total_price(items):
    pass

# Good: Use PascalCase for classes
class UserAccount:
    pass

# Good: Use UPPER_CASE for constants
MAX_CONNECTIONS = 100
API_KEY = "your-api-key"

# Good: Use proper spacing
result = (a + b) * c

# Bad: No spacing
result=(a+b)*c

# Good: Line length under 79 characters
long_variable_name = some_function_with_long_name(
    argument_one,
    argument_two,
    argument_three
)
```

### Error Handling Best Practices

```python
# Good: Specific exception handling
def divide_numbers(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        print("Error: Cannot divide by zero")
        return None
    except TypeError:
        print("Error: Invalid input types")
        return None

# Good: Use logging instead of print
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def process_data(data):
    try:
        # Process data
        result = some_processing(data)
        logger.info("Data processed successfully")
        return result
    except Exception as e:
        logger.error(f"Error processing data: {e}")
        raise
```

### Function Design

```python
# Good: Single responsibility principle
def calculate_tax(price, tax_rate):
    """Calculate tax for a given price and tax rate."""
    return price * tax_rate

def format_currency(amount):
    """Format amount as currency string."""
    return f"${amount:.2f}"

# Good: Use type hints (Python 3.5+)
from typing import List, Dict, Optional

def process_users(users: List[Dict[str, str]]) -> Optional[List[str]]:
    """Process a list of user dictionaries and return names."""
    if not users:
        return None
    
    return [user.get('name', 'Unknown') for user in users]
```

### Documentation

```python
class Calculator:
    """
    A simple calculator class.
    
    This class provides basic arithmetic operations.
    """
    
    def __init__(self):
        """Initialize the calculator."""
        self.history = []
    
    def add(self, a: float, b: float) -> float:
        """
        Add two numbers.
        
        Args:
            a (float): First number
            b (float): Second number
            
        Returns:
            float: Sum of a and b
            
        Example:
            >>> calc = Calculator()
            >>> calc.add(2, 3)
            5.0
        """
        result = a + b
        self.history.append(f"{a} + {b} = {result}")
        return result
```

---

## Projects and Examples

### Project 1: To-Do List Application

```python
# todo_app.py
import json
from datetime import datetime
from typing import List, Dict, Optional

class TodoItem:
    def __init__(self, title: str, description: str = "", priority: str = "medium"):
        self.id = id(self)
        self.title = title
        self.description = description
        self.priority = priority
        self.completed = False
        self.created_at = datetime.now()
        self.completed_at = None
    
    def mark_completed(self):
        """Mark the todo item as completed."""
        self.completed = True
        self.completed_at = datetime.now()
    
    def to_dict(self) -> Dict:
        """Convert todo item to dictionary."""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'priority': self.priority,
            'completed': self.completed,
            'created_at': self.created_at.isoformat(),
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }

class TodoList:
    def __init__(self):
        self.items: List[TodoItem] = []
    
    def add_item(self, title: str, description: str = "", priority: str = "medium"):
        """Add a new todo item."""
        item = TodoItem(title, description, priority)
        self.items.append(item)
        return item
    
    def remove_item(self, item_id: int) -> bool:
        """Remove a todo item by ID."""
        for i, item in enumerate(self.items):
            if item.id == item_id:
                del self.items[i]
                return True
        return False
    
    def get_item(self, item_id: int) -> Optional[TodoItem]:
        """Get a todo item by ID."""
        for item in self.items:
            if item.id == item_id:
                return item
        return None
    
    def list_items(self, completed: Optional[bool] = None) -> List[TodoItem]:
        """List todo items, optionally filtered by completion status."""
        if completed is None:
            return self.items
        return [item for item in self.items if item.completed == completed]
    
    def save_to_file(self, filename: str):
        """Save todo list to JSON file."""
        data = [item.to_dict() for item in self.items]
        with open(filename, 'w') as f:
            json.dump(data, f, indent=2)
    
    def load_from_file(self, filename: str):
        """Load todo list from JSON file."""
        try:
            with open(filename, 'r') as f:
                data = json.load(f)
            
            self.items = []
            for item_data in data:
                item = TodoItem(
                    item_data['title'],
                    item_data['description'],
                    item_data['priority']
                )
                item.completed = item_data['completed']
                item.created_at = datetime.fromisoformat(item_data['created_at'])
                if item_data['completed_at']:
                    item.completed_at = datetime.fromisoformat(item_data['completed_at'])
                self.items.append(item)
        except FileNotFoundError:
            print(f"File {filename} not found. Starting with empty todo list.")

def main():
    """Main function to run the todo app."""
    todo_list = TodoList()
    todo_list.load_from_file('todos.json')
    
    while True:
        print("\n=== Todo List Application ===")
        print("1. Add todo item")
        print("2. List all items")
        print("3. List pending items")
        print("4. List completed items")
        print("5. Mark item as completed")
        print("6. Remove item")
        print("7. Save and exit")
        
        choice = input("Enter your choice (1-7): ")
        
        if choice == '1':
            title = input("Enter title: ")
            description = input("Enter description (optional): ")
            priority = input("Enter priority (low/medium/high): ") or "medium"
            todo_list.add_item(title, description, priority)
            print("Todo item added successfully!")
        
        elif choice == '2':
            items = todo_list.list_items()
            if items:
                for item in items:
                    status = "✓" if item.completed else "○"
                    print(f"{status} [{item.id}] {item.title} ({item.priority})")
            else:
                print("No todo items found.")
        
        elif choice == '3':
            items = todo_list.list_items(completed=False)
            if items:
                for item in items:
                    print(f"○ [{item.id}] {item.title} ({item.priority})")
            else:
                print("No pending items.")
        
        elif choice == '4':
            items = todo_list.list_items(completed=True)
            if items:
                for item in items:
                    print(f"✓ [{item.id}] {item.title} ({item.priority})")
            else:
                print("No completed items.")
        
        elif choice == '5':
            try:
                item_id = int(input("Enter item ID to mark as completed: "))
                item = todo_list.get_item(item_id)
                if item:
                    item.mark_completed()
                    print("Item marked as completed!")
                else:
                    print("Item not found.")
            except ValueError:
                print("Invalid item ID.")
        
        elif choice == '6':
            try:
                item_id = int(input("Enter item ID to remove: "))
                if todo_list.remove_item(item_id):
                    print("Item removed successfully!")
                else:
                    print("Item not found.")
            except ValueError:
                print("Invalid item ID.")
        
        elif choice == '7':
            todo_list.save_to_file('todos.json')
            print("Todo list saved. Goodbye!")
            break
        
        else:
            print("Invalid choice. Please try again.")

if __name__ == "__main__":
    main()
```

### Project 2: Web Scraper

```python
# web_scraper.py
import requests
from bs4 import BeautifulSoup
import csv
import time
from typing import List, Dict

class WebScraper:
    def __init__(self, base_url: str, delay: float = 1.0):
        self.base_url = base_url
        self.delay = delay
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
    
    def get_page(self, url: str) -> BeautifulSoup:
        """Fetch and parse a web page."""
        try:
            response = self.session.get(url)
            response.raise_for_status()
            return BeautifulSoup(response.content, 'html.parser')
        except requests.RequestException as e:
            print(f"Error fetching {url}: {e}")
            return None
    
    def scrape_quotes(self, max_pages: int = 5) -> List[Dict]:
        """Scrape quotes from quotes.toscrape.com."""
        quotes = []
        
        for page in range(1, max_pages + 1):
            url = f"{self.base_url}/page/{page}/"
            print(f"Scraping page {page}...")
            
            soup = self.get_page(url)
            if not soup:
                break
            
            # Extract quotes from the page
            quote_elements = soup.find_all('div', class_='quote')
            
            if not quote_elements:
                print("No more quotes found.")
                break
            
            for quote_element in quote_elements:
                text = quote_element.find('span', class_='text').get_text()
                author = quote_element.find('small', class_='author').get_text()
                tags = [tag.get_text() for tag in quote_element.find_all('a', class_='tag')]
                
                quotes.append({
                    'text': text,
                    'author': author,
                    'tags': ', '.join(tags)
                })
            
            time.sleep(self.delay)  # Be respectful to the server
        
        return quotes
    
    def save_to_csv(self, quotes: List[Dict], filename: str):
        """Save quotes to CSV file."""
        with open(filename, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=['text', 'author', 'tags'])
            writer.writeheader()
            writer.writerows(quotes)
        print(f"Saved {len(quotes)} quotes to {filename}")

def main():
    """Main function to run the web scraper."""
    scraper = WebScraper('http://quotes.toscrape.com')
    
    print("Starting web scraper...")
    quotes = scraper.scrape_quotes(max_pages=3)
    
    if quotes:
        scraper.save_to_csv(quotes, 'quotes.csv')
        print(f"Scraped {len(quotes)} quotes successfully!")
        
        # Display first few quotes
        print("\nFirst 3 quotes:")
        for i, quote in enumerate(quotes[:3], 1):
            print(f"{i}. {quote['text']}")
            print(f"   - {quote['author']}")
            print(f"   Tags: {quote['tags']}\n")
    else:
        print("No quotes were scraped.")

if __name__ == "__main__":
    # Note: Install required packages first:
    # pip install requests beautifulsoup4
    main()
```

### Project 3: Data Analysis Script

```python
# data_analyzer.py
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List
import numpy as np

class DataAnalyzer:
    def __init__(self, data_file: str):
        self.data_file = data_file
        self.df = None
        self.load_data()
    
    def load_data(self):
        """Load data from CSV file."""
        try:
            self.df = pd.read_csv(self.data_file)
            print(f"Loaded {len(self.df)} rows of data from {self.data_file}")
        except FileNotFoundError:
            print(f"File {self.data_file} not found.")
        except Exception as e:
            print(f"Error loading data: {e}")
    
    def basic_info(self):
        """Display basic information about the dataset."""
        if self.df is None:
            return
        
        print("\n=== Dataset Information ===")
        print(f"Shape: {self.df.shape}")
        print(f"Columns: {list(self.df.columns)}")
        print("\nData Types:")
        print(self.df.dtypes)
        print("\nFirst 5 rows:")
        print(self.df.head())
        print("\nStatistical Summary:")
        print(self.df.describe())
    
    def missing_data_analysis(self):
        """Analyze missing data in the dataset."""
        if self.df is None:
            return
        
        print("\n=== Missing Data Analysis ===")
        missing_data = self.df.isnull().sum()
        missing_percent = (missing_data / len(self.df)) * 100
        
        missing_df = pd.DataFrame({
            'Missing Count': missing_data,
            'Missing Percentage': missing_percent
        })
        
        print(missing_df[missing_df['Missing Count'] > 0])
    
    def correlation_analysis(self):
        """Analyze correlations between numeric columns."""
        if self.df is None:
            return
        
        numeric_columns = self.df.select_dtypes(include=[np.number]).columns
        
        if len(numeric_columns) < 2:
            print("Not enough numeric columns for correlation analysis.")
            return
        
        print("\n=== Correlation Analysis ===")
        correlation_matrix = self.df[numeric_columns].corr()
        print(correlation_matrix)
        
        # Create heatmap
        plt.figure(figsize=(10, 8))
        sns.heatmap(correlation_matrix, annot=True, cmap='coolwarm', center=0)
        plt.title('Correlation Matrix')
        plt.tight_layout()
        plt.show()
    
    def create_visualizations(self):
        """Create various visualizations of the data."""
        if self.df is None:
            return
        
        numeric_columns = self.df.select_dtypes(include=[np.number]).columns
        
        if len(numeric_columns) == 0:
            print("No numeric columns found for visualization.")
            return
        
        # Distribution plots
        fig, axes = plt.subplots(2, 2, figsize=(15, 10))
        fig.suptitle('Data Distribution Analysis')
        
        for i, column in enumerate(numeric_columns[:4]):
            row = i // 2
            col = i % 2
            
            self.df[column].hist(bins=20, ax=axes[row, col])
            axes[row, col].set_title(f'Distribution of {column}')
            axes[row, col].set_xlabel(column)
            axes[row, col].set_ylabel('Frequency')
        
        plt.tight_layout()
        plt.show()
        
        # Box plots for outlier detection
        if len(numeric_columns) > 1:
            plt.figure(figsize=(12, 6))
            self.df[numeric_columns].boxplot()
            plt.title('Box Plots - Outlier Detection')
            plt.xticks(rotation=45)
            plt.tight_layout()
            plt.show()
    
    def generate_report(self, output_file: str = 'analysis_report.txt'):
        """Generate a comprehensive analysis report."""
        if self.df is None:
            return
        
        with open(output_file, 'w') as f:
            f.write("DATA ANALYSIS REPORT\n")
            f.write("=" * 50 + "\n\n")
            
            # Basic statistics
            f.write("BASIC STATISTICS\n")
            f.write("-" * 20 + "\n")
            f.write(f"Dataset shape: {self.df.shape}\n")
            f.write(f"Number of columns: {len(self.df.columns)}\n")
            f.write(f"Column names: {list(self.df.columns)}\n\n")
            
            # Missing data
            f.write("MISSING DATA SUMMARY\n")
            f.write("-" * 20 + "\n")
            missing_data = self.df.isnull().sum()
            for column, missing_count in missing_data.items():
                if missing_count > 0:
                    percentage = (missing_count / len(self.df)) * 100
                    f.write(f"{column}: {missing_count} ({percentage:.2f}%)\n")
            
            # Numeric column statistics
            numeric_columns = self.df.select_dtypes(include=[np.number]).columns
            if len(numeric_columns) > 0:
                f.write("\nNUMERIC COLUMN STATISTICS\n")
                f.write("-" * 25 + "\n")
                for column in numeric_columns:
                    f.write(f"\n{column}:\n")
                    f.write(f"  Mean: {self.df[column].mean():.2f}\n")
                    f.write(f"  Median: {self.df[column].median():.2f}\n")
                    f.write(f"  Std Dev: {self.df[column].std():.2f}\n")
                    f.write(f"  Min: {self.df[column].min():.2f}\n")
                    f.write(f"  Max: {self.df[column].max():.2f}\n")
        
        print(f"Analysis report saved to {output_file}")

def create_sample_data():
    """Create sample data for demonstration."""
    np.random.seed(42)
    
    data = {
        'Name': [f'Person_{i}' for i in range(1, 101)],
        'Age': np.random.randint(18, 65, 100),
        'Salary': np.random.normal(50000, 15000, 100),
        'Experience': np.random.randint(0, 20, 100),
        'Department': np.random.choice(['IT', 'HR', 'Finance', 'Marketing'], 100)
    }
    
    # Add some missing values
    data['Salary'][np.random.choice(100, 5, replace=False)] = np.nan
    
    df = pd.DataFrame(data)
    df.to_csv('sample_data.csv', index=False)
    print("Sample data created: sample_data.csv")

def main():
    """Main function to run the data analyzer."""
    # Create sample data if it doesn't exist
    try:
        pd.read_csv('sample_data.csv')
    except FileNotFoundError:
        create_sample_data()
    
    # Initialize analyzer
    analyzer = DataAnalyzer('sample_data.csv')
    
    # Perform analysis
    analyzer.basic_info()
    analyzer.missing_data_analysis()
    analyzer.correlation_analysis()
    analyzer.create_visualizations()
    analyzer.generate_report()

if __name__ == "__main__":
    # Note: Install required packages first:
    # pip install pandas matplotlib seaborn numpy
    main()
```

---

## Getting Started - Quick Setup Guide

### 1. Create Your First Project

```bash
# Create project directory
mkdir my_python_project
cd my_python_project

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Create project structure
mkdir src tests docs
touch src/__init__.py
touch src/main.py
touch tests/test_main.py
touch requirements.txt
touch README.md
```

### 2. Essential Tools Setup

```bash
# Install development tools
pip install black flake8 pytest ipython

# Create setup.cfg for flake8
echo "[flake8]
max-line-length = 88
exclude = venv,__pycache__" > setup.cfg

# Create .gitignore
echo "venv/
__pycache__/
*.pyc
*.pyo
*.egg-info/
.pytest_cache/
.coverage" > .gitignore
```

### 3. Your First Python Script

```python
# src/main.py
def main():
    """Main function of the application."""
    print("Welcome to Python!")
    
    # Get user input
    name = input("What's your name? ")
    print(f"Hello, {name}! Welcome to Python programming!")
    
    # Simple calculation
    try:
        age = int(input("How old are you? "))
        years_to_100 = 100 - age
        print(f"You have {years_to_100} years until you're 100!")
    except ValueError:
        print("Please enter a valid number for age.")

if __name__ == "__main__":
    main()
```

### 4. Running Your Code

```bash
# Run your script
python src/main.py

# Run with Python interpreter
python -i src/main.py  # Interactive mode after execution

# Format code with black
black src/

# Check code style
flake8 src/

# Run tests
pytest tests/
```

---

## Next Steps

### Learning Path
1. **Master the Basics:** Variables, data types, control flow
2. **Functions and Modules:** Code organization and reusability
3. **Object-Oriented Programming:** Classes, inheritance, polymorphism
4. **File Handling and Data Processing:** Working with external data
5. **Error Handling:** Writing robust code
6. **Testing:** Writing and running tests
7. **Popular Libraries:** requests, pandas, matplotlib, etc.
8. **Web Development:** Flask or Django
9. **Data Science:** NumPy, pandas, matplotlib, scikit-learn
10. **Advanced Topics:** Decorators, generators, async programming

### Resources for Continued Learning
- **Official Python Documentation:** [python.org](https://docs.python.org/)
- **Real Python:** [realpython.com](https://realpython.com/)
- **Python Package Index (PyPI):** [pypi.org](https://pypi.org/)
- **GitHub:** Explore Python projects and contribute
- **Stack Overflow:** Get help with specific problems

### Project Ideas
1. **Command-line calculator**
2. **Weather app using APIs**
3. **Web scraper for news/data**
4. **Personal expense tracker**
5. **Simple web application with Flask**
6. **Data analysis dashboard**
7. **Game (like Tic-Tac-Toe or Hangman)**
8. **Task automation scripts**

---

This comprehensive Python tutorial covers the essential concepts you need to get started with Python programming. Practice with the examples, work on the projects, and gradually explore more advanced topics as you become comfortable with the basics. Remember, programming is best learned by doing, so write code regularly and experiment with different concepts!

Happy coding! 🐍
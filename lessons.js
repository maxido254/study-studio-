/* Lesson content. Add your own lessons by copying one object in LESSONS.
   Each lesson has: id, title, text (array of paragraphs, also read aloud),
   diagram (function returning SVG markup for a 480x220 canvas),
   and practical { task, starter, solution, expected }. */

const defs = '<defs><marker id="a" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#333"/></marker></defs>';
const box = (x, y, w, h, t, f = '#e8f0fe') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${f}" stroke="#3b5bdb" stroke-width="2"/>` +
  `<text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="15" font-family="Arial" fill="#111">${t}</text>`;
const arrow = (x1, y1, x2, y2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333" stroke-width="2" marker-end="url(#a)"/>`;
const note = (x, y, t, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="13" font-family="Arial" fill="#444">${t}</text>`;

const LESSONS = [
  {
    id: 'variables',
    title: '1. Variables and data types',
    text: [
      'A variable is a named box that holds a value. You create one with the equals sign.',
      'Python has four basic types. An integer is a whole number. A float is a number with a decimal point. A string is text inside quotes. A boolean is either True or False.',
      'Use meaningful names in snake case, like total price, so that other people and your future self can read your code.',
      'The function print shows a value on the screen, and an f string lets you put variables inside text.'
    ],
    diagram: () => defs +
      box(30, 25, 110, 42, 'name') + arrow(140, 46, 200, 46) + box(205, 25, 150, 42, '"Amina"  (str)', '#fff3bf') +
      box(30, 90, 110, 42, 'age') + arrow(140, 111, 200, 111) + box(205, 90, 150, 42, '19  (int)', '#d3f9d8') +
      box(30, 155, 110, 42, 'price') + arrow(140, 176, 200, 176) + box(205, 155, 150, 42, '12.5  (float)', '#ffe3e3') +
      note(420, 111, 'a variable', 'middle') + note(420, 128, 'points to a value', 'middle'),
    practical: {
      task: 'Print the sentence: Amina will be 20 next year. Use the variables, and add 1 to age inside the f-string.',
      starter: 'name = "Amina"\nage = 19\n# write one print line below\n',
      solution: 'name = "Amina"\nage = 19\nprint(f"{name} will be {age + 1} next year")\n',
      expected: 'Amina will be 20 next year'
    }
  },
  {
    id: 'decisions',
    title: '2. Making decisions with if',
    text: [
      'A program decides what to do using if, elif and else. Python checks the conditions from top to bottom and runs only the first one that is true.',
      'Indentation matters. The four spaces at the start of a line tell Python which lines belong inside the decision.',
      'Remember that a single equals sign assigns a value, and a double equals sign compares two values.'
    ],
    diagram: () => defs +
      box(160, 8, 160, 34, 'score = 72', '#fff3bf') + arrow(240, 42, 240, 62) +
      box(160, 62, 160, 34, 'score >= 80 ?') + arrow(320, 79, 390, 79) + note(355, 72, 'yes') + box(390, 62, 70, 34, 'A', '#d3f9d8') +
      arrow(240, 96, 240, 116) + note(256, 110, 'no', 'start') +
      box(160, 116, 160, 34, 'score >= 70 ?') + arrow(320, 133, 390, 133) + note(355, 126, 'yes') + box(390, 116, 70, 34, 'B', '#d3f9d8') +
      arrow(240, 150, 240, 170) + note(256, 164, 'no', 'start') +
      box(160, 170, 160, 34, 'else: Fail', '#ffe3e3'),
    practical: {
      task: 'The variable score is 72. Print A for 80 or more, B for 70 or more, C for 60 or more, otherwise Fail. It should print B.',
      starter: 'score = 72\n# write your if / elif / else here\n',
      solution: 'score = 72\nif score >= 80:\n    print("A")\nelif score >= 70:\n    print("B")\nelif score >= 60:\n    print("C")\nelse:\n    print("Fail")\n',
      expected: 'B'
    }
  },
  {
    id: 'loops',
    title: '3. Loops',
    text: [
      'A loop repeats code. Use a for loop when you know how many times, and a while loop when you do not.',
      'The function range gives you a series of numbers. Range one to six counts from one up to five, because it stops before the end value.',
      'Be careful with while loops. Something inside the loop must eventually make the condition false, or the program will run forever.'
    ],
    diagram: () => defs +
      box(20, 85, 90, 40, 'i = 1', '#fff3bf') + arrow(110, 105, 150, 105) +
      box(150, 85, 120, 40, 'i <= 5 ?') + arrow(270, 105, 320, 105) + note(295, 98, 'yes') +
      box(320, 85, 140, 40, 'print(i)', '#d3f9d8') +
      arrow(390, 125, 390, 165) + box(320, 165, 140, 36, 'i = i + 1') +
      `<path d="M320 183 L210 183 L210 127" fill="none" stroke="#333" stroke-width="2" marker-end="url(#a)"/>` +
      arrow(210, 85, 210, 45) + note(226, 62, 'no', 'start') + box(160, 10, 100, 34, 'stop', '#ffe3e3'),
    practical: {
      task: 'Use a for loop to print the numbers 1 to 5, each on its own line. Then print Total: followed by their sum (15).',
      starter: 'total = 0\n# your loop here\n',
      solution: 'total = 0\nfor i in range(1, 6):\n    print(i)\n    total += i\nprint("Total:", total)\n',
      expected: '1\n2\n3\n4\n5\nTotal: 15'
    }
  },
  {
    id: 'functions',
    title: '4. Functions',
    text: [
      'A function is a named, reusable block of code. You define it with def, give it parameters, and send a result back with return.',
      'Print shows something on the screen. Return hands a value back to the code that called the function, so you can store it and use it again.',
      'A good function does one job and has a clear name, like is even or calculate tax.'
    ],
    diagram: () => defs +
      box(15, 85, 110, 44, 'arguments', '#fff3bf') + arrow(125, 107, 165, 107) +
      box(165, 55, 150, 104, '') + note(240, 92, 'def is_even(n):') + note(240, 114, 'return n % 2 == 0') +
      arrow(315, 107, 355, 107) + box(355, 85, 110, 44, 'result', '#d3f9d8') +
      note(70, 150, 'e.g. 4') + note(410, 150, 'e.g. True'),
    practical: {
      task: 'Write the function is_even(n) so that it returns True when n is even and False otherwise. The two print lines are already there.',
      starter: 'def is_even(n):\n    # your code here\n    pass\n\nprint(is_even(4))\nprint(is_even(7))\n',
      solution: 'def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(4))\nprint(is_even(7))\n',
      expected: 'True\nFalse'
    }
  },
  {
    id: 'collections',
    title: '5. Lists and dictionaries',
    text: [
      'A list holds many items in order. Counting starts at zero, so the first item is at position zero.',
      'A dictionary stores pairs of a key and a value, like a phone book. You look up a value by its key.',
      'Counting things with a dictionary is a very common pattern. For each item, add one to its count, starting from zero if the key is new.'
    ],
    diagram: () => defs +
      note(240, 22, 'fruits = ["apple", "banana", "cherry", "mango"]') +
      box(40, 40, 90, 44, 'apple') + box(130, 40, 90, 44, 'banana') + box(220, 40, 90, 44, 'cherry') + box(310, 40, 90, 44, 'mango') +
      note(85, 104, '[0]') + note(175, 104, '[1]') + note(265, 104, '[2]') + note(355, 104, '[3]') +
      note(240, 144, 'counts = {"to": 2, "be": 2, "or": 1}') +
      box(80, 160, 100, 40, '"to"  :  2', '#fff3bf') + box(190, 160, 100, 40, '"be"  :  2', '#fff3bf') + box(300, 160, 100, 40, '"or"  :  1', '#fff3bf'),
    practical: {
      task: 'Count how many times each word appears in the list. The program should print the count for "to" (2) and then how many different words there are (4).',
      starter: 'words = "to be or not to be".split()\ncounts = {}\n# fill counts with a loop\nprint(counts["to"])\nprint(len(counts))\n',
      solution: 'words = "to be or not to be".split()\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts["to"])\nprint(len(counts))\n',
      expected: '2\n4'
    }
  },
  {
    id: 'errors',
    title: '6. Handling errors',
    text: [
      'Programs fail when they meet bad input. The try and except statements let you catch an error and respond to it instead of crashing.',
      'Catch specific errors, like value error, not everything. A bare except hides real bugs.',
      'Never trust input from users. Checking and cleaning input is also one of the first habits of secure programming.'
    ],
    diagram: () => defs +
      box(30, 85, 130, 44, 'try: int(text)', '#fff3bf') +
      arrow(160, 97, 250, 55) + note(215, 62, 'works') + box(250, 30, 190, 40, 'return the number', '#d3f9d8') +
      arrow(160, 117, 250, 160) + note(205, 160, 'ValueError') + box(250, 140, 190, 40, 'except: return None', '#ffe3e3'),
    practical: {
      task: 'Write safe_int(text). It should return the number for "42", and None (not crash) for "abc". Use try and except ValueError.',
      starter: 'def safe_int(text):\n    # your code here\n    pass\n\nprint(safe_int("42"))\nprint(safe_int("abc"))\n',
      solution: 'def safe_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None\n\nprint(safe_int("42"))\nprint(safe_int("abc"))\n',
      expected: '42\nNone'
    }
  }
];

if (typeof module !== 'undefined') module.exports = { LESSONS };

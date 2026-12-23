/* Course content added on top of the lessons: three more CS101 lessons, the unit order,
   hints and quiz questions.
   A quiz question is [question, correct answer, wrong, wrong, why]. Answers are shuffled on screen. */

LESSONS.push(
  {
    id: 'strings',
    title: 'Strings: working with text',
    text: [
      'A string is a sequence of characters. You can take one character by its position, or a slice, which is a part of the string.',
      'Positions start at zero, and negative positions count from the end. A slice stops before the end position.',
      'Strings cannot be changed in place. Methods like upper, strip and replace give you a new string, so store the result in a variable.',
      'The split method cuts a string into a list of words, and join puts a list back together.'
    ],
    diagram: () => defs +
      note(240, 30, 's = "PYTHON"') +
      ['P', 'Y', 'T', 'H', 'O', 'N'].map((c, i) => box(90 + i * 50, 50, 50, 44, c) + note(115 + i * 50, 112, '[' + i + ']') + note(115 + i * 50, 132, '[' + (i - 6) + ']')).join('') +
      box(140, 160, 200, 40, 's[0:3]  gives  "PYT"', '#d3f9d8'),
    practical: {
      task: 'The text has extra spaces and mixed capitals. Remove the spaces, then print: the text in lower case, the number of words, and the first word.',
      starter: 'text = "  Learn To BUILD Real Apps  "\n# your code here\n',
      solution: 'text = "  Learn To BUILD Real Apps  "\nclean = text.strip().lower()\nprint(clean)\nprint(len(clean.split()))\nprint(clean.split()[0])\n',
      expected: 'learn to build real apps\n5\nlearn'
    }
  },
  {
    id: 'files',
    title: 'Files and JSON: saving data',
    text: [
      'A program forgets everything when it stops. To keep data, write it to a file.',
      'Use the with statement to open a file. It closes the file for you, even if something goes wrong.',
      'The mode w writes and erases what was there. The mode a adds to the end. The mode r reads.',
      'JSON turns lists and dictionaries into text and back again. It is how most apps save settings and exchange data.'
    ],
    diagram: () => defs +
      box(20, 80, 120, 60, 'dictionary', '#fff3bf') + arrow(140, 95, 250, 95) + note(195, 86, 'json.dump') +
      box(250, 80, 140, 60, 'scores.json', '#e8f0fe') + arrow(250, 128, 140, 128) + note(195, 148, 'json.load') +
      note(320, 165, 'stays on disk after the program stops'),
    practical: {
      task: 'Save the scores dictionary to scores.json, load it again into a new variable, then print the score of "amina" and the number of players.',
      starter: 'import json\n\nscores = {"amina": 78, "brian": 64, "chao": 91}\n# save, load, print\n',
      solution: 'import json\n\nscores = {"amina": 78, "brian": 64, "chao": 91}\nwith open("scores.json", "w") as f:\n    json.dump(scores, f)\nwith open("scores.json") as f:\n    loaded = json.load(f)\nprint(loaded["amina"])\nprint(len(loaded))\n',
      expected: '78\n3'
    }
  },
  {
    id: 'modules',
    title: 'Modules and testing your code',
    text: [
      'A module is a file of code that you can import and reuse. Python comes with many, such as math, random and datetime.',
      'Splitting a program into modules keeps each file small and easy to understand.',
      'A test is code that checks other code. The assert statement stops the program if something is not true.',
      'Test the normal case and also the edges, like zero, an empty list or a very large number. Most bugs live at the edges.'
    ],
    diagram: () => defs +
      box(20, 30, 120, 40, 'math', '#d3f9d8') + box(20, 90, 120, 40, 'random', '#d3f9d8') + box(20, 150, 120, 40, 'mytools', '#fff3bf') +
      arrow(140, 50, 230, 100) + arrow(140, 110, 230, 110) + arrow(140, 170, 230, 120) +
      box(230, 85, 110, 50, 'main.py') + arrow(340, 110, 375, 110) + box(375, 85, 90, 50, 'tests', '#ffe3e3'),
    practical: {
      task: 'Import math. Write circle_area(r) that returns pi times r squared, rounded to 2 decimals. The assert lines must pass, then print the area for radius 3.',
      starter: 'import math\n\ndef circle_area(r):\n    # your code here\n    pass\n\nassert circle_area(0) == 0\nassert circle_area(1) == 3.14\nprint(circle_area(3))\n',
      solution: 'import math\n\ndef circle_area(r):\n    return round(math.pi * r ** 2, 2)\n\nassert circle_area(0) == 0\nassert circle_area(1) == 3.14\nprint(circle_area(3))\n',
      expected: '28.27'
    }
  }
);

const UNITS = [
  { name: 'Unit 1: Python foundations', ids: ['variables', 'decisions', 'loops', 'functions', 'collections', 'strings', 'files', 'errors', 'modules'] },
  { name: 'Unit 2: How real apps work', ids: ['pwa', 'cache', 'deadzone', 'signing', 'packets', 'states', 'versions', 'presets', 'scan'] }
];

/* Put the lessons in course order and number them. */
(function orderLessons() {
  const byId = {};
  LESSONS.forEach(l => { byId[l.id] = l; });
  const ordered = [];
  UNITS.forEach(u => u.ids.forEach(id => ordered.push(byId[id])));
  ordered.forEach((l, i) => { l.title = (i + 1) + '. ' + l.title.replace(/^\d+\.\s*/, ''); });
  LESSONS.splice(0, LESSONS.length, ...ordered);
})();

const HINTS = {
  variables: ['An f-string starts with f before the quote, and variables go inside { }.', 'Shape: print(f"{name} will be {age + 1} next year")'],
  decisions: ['Start with the biggest number: if score >= 80.', 'Use elif for 70 and 60, and finish with else.'],
  loops: ['range(1, 6) gives 1, 2, 3, 4, 5.', 'Inside the loop: print(i) then total += i. Print the total after the loop, not indented.'],
  functions: ['n % 2 is the remainder after dividing by 2.', 'You can return the comparison itself: return n % 2 == 0'],
  collections: ['Loop with: for w in words:', 'counts[w] = counts.get(w, 0) + 1'],
  strings: ['strip() removes outer spaces and lower() makes small letters. Chain them.', 'split() gives a list of words; [0] is the first one.'],
  files: ['Open with "w" and call json.dump(scores, f).', 'Open again without a mode and use loaded = json.load(f).'],
  errors: ['Put int(text) inside try.', 'Under except ValueError: return None'],
  modules: ['math.pi is the value of pi, and r ** 2 is r squared.', 'return round(math.pi * r ** 2, 2)'],
  pwa: ['A dictionary is written with { } and "key": value pairs.', '"short_name": name and "display": "standalone"'],
  cache: ['First check: if url in cache: return cache[url]', 'Otherwise data = network(url), store it, return it.'],
  deadzone: ['v = (raw - 128) / 128 and a = abs(v)', 'The sign is 1 if v > 0 else -1.'],
  signing: ['Start with key = ("AWS4" + secret).encode()', 'Loop: for part in (day, region, service, "aws4_request"):'],
  packets: ['range(0, len(data), size) gives the start of each chunk.', 'The number is i // size and the chunk is data[i:i + size].'],
  states: ['The dictionary key is the pair (state, event).', 'TRANSITIONS.get((state, event), state)'],
  versions: ['major, minor, patch = [int(n) for n in version.split(".")]', 'Return an f-string for each case.'],
  presets: ['Check the strongest preset first.', 'Join two conditions with and.'],
  scan: ['ext = name.rsplit(".", 1)[-1].lower()', 'groups.setdefault(ext, []).append(name)']
};

const QUIZ = {
  variables: [
    ['What is the type of 3.5 in Python?', 'float', 'int', 'str', 'Numbers with a decimal point are floats.'],
    ['What does input() always give you?', 'A string', 'An integer', 'A boolean', 'Convert it with int() or float() to do maths.'],
    ['Which is a valid variable name?', 'total_price', '2total', 'total price', 'No spaces, and it cannot start with a digit.'],
    ['What is 17 % 5?', '2', '3', '3.4', '% gives the remainder: 17 = 3 x 5 + 2.']
  ],
  decisions: [
    ['Which operator checks that two values are equal?', '==', '=', '!=', 'A single = assigns a value.'],
    ['In an if / elif / else chain, how many branches can run?', 'Only one', 'Every true one', 'At least two', 'Python stops at the first true condition.'],
    ['How does Python know which lines are inside an if?', 'Indentation', 'Curly braces', 'Semicolons', 'Use 4 spaces.'],
    ['What is True and False?', 'False', 'True', 'An error', 'and needs both sides to be true.']
  ],
  loops: [
    ['What numbers does range(2, 5) give?', '2, 3, 4', '2, 3, 4, 5', '3, 4, 5', 'range stops before the end value.'],
    ['Which loop is best when you do not know how many repeats you need?', 'while', 'for', 'range', 'while repeats as long as a condition is true.'],
    ['What does break do?', 'Leaves the loop', 'Skips one turn', 'Ends the program', 'continue is the one that skips a turn.'],
    ['What causes an infinite loop?', 'The condition never becomes false', 'Using a for loop', 'Printing inside a loop', 'Something in the loop must change the condition.']
  ],
  functions: [
    ['What does return do?', 'Gives a value back to the caller', 'Shows a value on screen', 'Restarts the function', 'print shows, return hands back.'],
    ['What does a function without return give back?', 'None', '0', 'An error', 'None means no value.'],
    ['In def area(w, h):, what are w and h?', 'Parameters', 'Modules', 'Return values', 'The values you pass in are called arguments.'],
    ['What must a recursive function have?', 'A base case', 'A while loop', 'A global variable', 'Without it the calls never stop.']
  ],
  collections: [
    ['What is the first position in a list?', '0', '1', '-1', '-1 is the last item.'],
    ['Which collection stores key and value pairs?', 'dictionary', 'list', 'tuple', 'Look values up by their key.'],
    ['Which collection removes duplicates?', 'set', 'list', 'tuple', 'A set keeps each value once.'],
    ['After b = a for a list a, what does b.append(1) do?', 'Changes a too', 'Changes only b', 'Raises an error', 'Both names point to the same list. Use a.copy().']
  ],
  strings: [
    ['What is "PYTHON"[1:3]?', 'YT', 'PY', 'YTH', 'Positions 1 and 2; the slice stops before 3.'],
    ['What does "a,b,c".split(",") return?', "['a', 'b', 'c']", "'abc'", "('a,b,c')", 'split cuts at each comma.'],
    ['Can you change one character of a string in place?', 'No, strings are immutable', 'Yes, with s[0] = "x"', 'Only in loops', 'Build a new string instead.'],
    ['What does "  hi ".strip() give?', '"hi"', '"  hi"', '"hi "', 'strip removes spaces at both ends.']
  ],
  files: [
    ['What does mode "w" do to an existing file?', 'Erases it and writes', 'Adds to the end', 'Only reads it', 'Use "a" to append.'],
    ['Why use with open(...)?', 'The file is closed automatically', 'It makes files smaller', 'It hides the file', 'Even when an error happens.'],
    ['Which function turns a dictionary into a JSON file?', 'json.dump', 'json.load', 'json.read', 'load reads it back.'],
    ['What error do you get reading a missing file?', 'FileNotFoundError', 'KeyError', 'IndexError', 'Catch it with try / except.']
  ],
  errors: [
    ['Which error does int("abc") raise?', 'ValueError', 'TypeError', 'NameError', 'Right type (text), bad value.'],
    ['Why avoid a bare except:?', 'It hides real bugs', 'It is slower', 'It is not allowed', 'Catch the specific error you expect.'],
    ['Which kind of error gives no message at all?', 'Logic error', 'Syntax error', 'Runtime error', 'The program runs but the answer is wrong. Test it.'],
    ['When does finally run?', 'Always', 'Only after an error', 'Only without errors', 'It is used for clean-up.']
  ],
  modules: [
    ['How do you use the square root function from math?', 'math.sqrt(9)', 'sqrt.math(9)', 'math->sqrt(9)', 'First import math.'],
    ['What does assert x > 0 do when x is 0?', 'Stops with AssertionError', 'Sets x to 1', 'Prints a warning and continues', 'assert checks that something is true.'],
    ['Which inputs are most likely to show bugs?', 'Edge cases like zero or empty', 'Only typical values', 'Only very common names', 'Test the edges.'],
    ['What installs a package from the internet?', 'pip install', 'import get', 'python add', 'pip is the Python package installer.']
  ],
  pwa: [
    ['Which file gives an installed web app its name and icon?', 'The manifest', 'style.css', 'README.md', 'The manifest is a JSON file.'],
    ['What does a service worker make possible?', 'Working offline', 'Faster typing', 'Bigger screens', 'It can answer requests from a cache.'],
    ['What does Capacitor do?', 'Wraps a website as a native app', 'Designs logos', 'Hosts websites', 'This app uses it to build the APK.'],
    ['What must a website use for a service worker (besides localhost)?', 'HTTPS', 'Python', 'A database', 'Browsers require a secure connection.']
  ],
  cache: [
    ['In cache first, what happens when the file is cached?', 'It is returned without the network', 'It is downloaded again', 'It is deleted', 'That is why it works offline.'],
    ['What is the risk of cache first?', 'Old copies can get stuck', 'No offline use', 'Slower second visit', 'Change the cache name when files change.'],
    ['Which Python type works like a cache here?', 'dictionary', 'integer', 'boolean', 'url is the key, content the value.'],
    ['What should happen on a cache miss?', 'Fetch, store, return', 'Show an error', 'Wait forever', 'Then the next time it is a hit.']
  ],
  deadzone: [
    ['Why do games use a stick deadzone?', 'Sticks never rest exactly at centre', 'To save battery', 'To add vibration', 'It stops drift.'],
    ['With raw values 0 to 255, what is the centre?', 'About 128', '0', '255', 'Half of the range.'],
    ['Why rescale after removing the deadzone?', 'So a full push still reaches 1', 'To make it slower', 'To use less memory', 'Otherwise you lose top speed.'],
    ['What does abs(-0.4) give?', '0.4', '-0.4', '0', 'abs removes the sign.']
  ],
  signing: [
    ['Where should a secret key never be?', 'In a public repository', 'In a secret setting', 'On your own machine', 'Anyone who reads it can act as you.'],
    ['What does a signature prove?', 'The sender knows the key', 'The file is small', 'The network is fast', 'And that the signed parts were not changed.'],
    ['What should you do if a key leaks?', 'Revoke it and make a new one', 'Delete the README', 'Nothing', 'Removing it from the file is not enough; history keeps it.'],
    ['HMAC combines a hash function with what?', 'A secret key', 'A picture', 'A password list', 'Here the hash is SHA-256.']
  ],
  packets: [
    ['Why split a video frame into packets?', 'It is too big for one network message', 'To change its colour', 'To encrypt it', 'Each packet stays under the size limit.'],
    ['Why is UDP used for live video?', 'It does not wait to resend lost data', 'It never loses data', 'It works without a network', 'Late video is useless video.'],
    ['What lets the receiver order packets?', 'A sequence number', 'The file name', 'The screen size', 'It also shows which one is missing.'],
    ['How many 1000-byte packets hold 2500 bytes?', '3', '2', '2.5', 'The last one is partly full.']
  ],
  states: [
    ['What is a state machine?', 'States plus allowed moves between them', 'A type of computer', 'A sorting method', 'It blocks impossible moves.'],
    ['A finished download receives "resume". What should happen?', 'Nothing', 'It restarts', 'The app crashes', 'There is no such transition.'],
    ['What can be used as a dictionary key for (state, event)?', 'A tuple', 'A list', 'A set', 'Keys must not change.'],
    ['Why are state machines easy to test?', 'Each move has one clear result', 'They have no code', 'They never fail', 'Check each pair.']
  ],
  versions: [
    ['In 2.4.7, which number is the patch?', '7', '2', '4', 'major.minor.patch.'],
    ['You fix a small bug in 1.2.3. What is the new version?', '1.2.4', '2.0.0', '1.3.0', 'A fix raises the patch.'],
    ['What does GitHub Actions do in your repos?', 'Builds the app automatically on push', 'Writes the code', 'Sells the app', 'It runs your workflow file.'],
    ['Which change needs a new major version?', 'One that breaks compatibility', 'A typo fix', 'A new icon', 'It warns users to take care.']
  ],
  presets: [
    ['Why check the strongest preset first?', 'The first true condition wins', 'It runs faster', 'Python requires it', 'Otherwise a strong PC matches a weaker rule.'],
    ['What does a >= 8 and b >= 4 need?', 'Both true', 'One true', 'Both false', 'and needs both.'],
    ['Which language is LeanDroid written in?', 'Go', 'Java', 'PHP', 'The logic is the same in any language.'],
    ['What belongs in the else branch?', 'The safe default', 'The fastest setting', 'Nothing ever', 'It catches every other case.']
  ],
  scan: [
    ['What does "a.tar.gz".rsplit(".", 1)[-1] give?', 'gz', 'tar', 'a', 'It splits once from the right.'],
    ['Why lower-case the extension?', 'So PNG and png group together', 'To save space', 'Windows requires it', 'Normalise before comparing.'],
    ['What does setdefault(key, []) do?', 'Creates the list if the key is missing', 'Deletes the key', 'Sorts the dictionary', 'Then you can append.'],
    ['Which structure fits "extension to list of files"?', 'Dictionary of lists', 'One integer', 'A single string', 'One list per key.']
  ]
};

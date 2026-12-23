/* Lessons 7 to 15: how real apps are built, taken from the public repos
   holy-bible, kenya-history, knight-music, maxidods4, phone-cast, comet-browser,
   lean-droid, PC-STATION- and phonepad.
   Each practical rebuilds, in small Python, the idea that repo uses. */

const mono = (x, y, t, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" font-family="monospace" fill="#222">${t}</text>`;

LESSONS.push(
  {
    id: 'pwa',
    title: '7. Installable web apps (holy-bible, kenya-history)',
    text: [
      "Your holy bible and kenya history apps are websites that behave like phone apps. Two small files make that happen.",
      "The manifest is a JSON file that tells the phone the app's name, colours, icons and that it should open full screen, with no browser bar.",
      "The service worker is a script that the browser keeps running in the background. It decides what to do with every network request, and that is what makes an app work offline.",
      "To turn the same website into a real Android app, you wrap it with Capacitor, and a GitHub Action builds the APK for you. That is exactly how this app is built."
    ],
    diagram: () => defs +
      box(20, 20, 130, 40, 'index.html', '#fff3bf') + box(20, 90, 130, 40, 'manifest.json', '#d3f9d8') + box(20, 160, 130, 40, 'sw.js', '#ffe3e3') +
      arrow(150, 40, 230, 100) + arrow(150, 110, 230, 110) + arrow(150, 180, 230, 120) +
      box(230, 80, 110, 60, 'Browser') + arrow(340, 110, 380, 110) + box(380, 80, 90, 60, 'App icon', '#d3f9d8') +
      note(190, 55, 'links to', 'middle') + note(190, 200, 'works offline'),
    practical: {
      task: 'Write make_manifest(name, color) that returns a dictionary with the keys name, short_name (same as name), display set to "standalone", and theme_color. The print lines are already there.',
      starter: 'def make_manifest(name, color):\n    # return the dictionary here\n    pass\n\nm = make_manifest("Holy Bible", "#0E1A2B")\nprint(m["short_name"])\nprint(m["display"])\nprint(m["theme_color"])\n',
      solution: 'def make_manifest(name, color):\n    return {"name": name, "short_name": name, "display": "standalone", "theme_color": color}\n\nm = make_manifest("Holy Bible", "#0E1A2B")\nprint(m["short_name"])\nprint(m["display"])\nprint(m["theme_color"])\n',
      expected: 'Holy Bible\nstandalone\n#0E1A2B'
    }
  },
  {
    id: 'cache',
    title: '8. Working offline: cache first',
    text: [
      "The service worker in your apps uses a pattern called cache first. When the app asks for a file, it looks in the cache. If the file is there, it answers at once. If not, it goes to the network, saves a copy, and then answers.",
      "This makes the second visit instant and lets the app run with no internet. The cost is that old copies can get stuck, so the apps change the cache name, like version seven, whenever the files change.",
      "In Python, a dictionary works like the cache, and a function stands in for the network."
    ],
    diagram: () => defs +
      box(15, 85, 100, 44, 'request', '#fff3bf') + arrow(115, 107, 155, 107) +
      box(155, 85, 110, 44, 'in cache ?') + arrow(265, 95, 330, 50) + note(305, 62, 'yes') +
      box(330, 28, 140, 40, 'serve the copy', '#d3f9d8') +
      arrow(265, 120, 330, 165) + note(305, 160, 'no') + box(330, 150, 140, 40, 'network, save copy', '#ffe3e3'),
    practical: {
      task: 'Write cache_first(url, cache, network). If url is in cache return it. Otherwise call network(url), store the result in cache, and return it. The network should be called only once for the same url.',
      starter: 'def cache_first(url, cache, network):\n    # your code here\n    pass\n\ncalls = []\ndef network(url):\n    calls.append(url)\n    return "data:" + url\n\ncache = {}\nprint(cache_first("/app.js", cache, network))\nprint(cache_first("/app.js", cache, network))\nprint(len(calls))\n',
      solution: 'def cache_first(url, cache, network):\n    if url in cache:\n        return cache[url]\n    data = network(url)\n    cache[url] = data\n    return data\n\ncalls = []\ndef network(url):\n    calls.append(url)\n    return "data:" + url\n\ncache = {}\nprint(cache_first("/app.js", cache, network))\nprint(cache_first("/app.js", cache, network))\nprint(len(calls))\n',
      expected: 'data:/app.js\ndata:/app.js\n1'
    }
  },
  {
    id: 'deadzone',
    title: '9. Game controllers and deadzones (maxidods4)',
    text: [
      "Your MaxiDodPS3 app turns PlayStation controllers into virtual Xbox controllers. A stick reports a raw number from zero to two hundred fifty five, and the middle, around one hundred twenty eight, means untouched.",
      "Real sticks never rest at exactly the middle, so games would drift. The fix is a deadzone: ignore small movements near the centre.",
      "Your code also rescales what is left so that pushing the stick fully still reaches one. That is the function called Norm in your VirtualPad file. Here you build the same idea in Python."
    ],
    diagram: () => defs +
      `<line x1="40" y1="110" x2="440" y2="110" stroke="#333" stroke-width="3"/>` +
      `<rect x="215" y="80" width="50" height="60" fill="#ffe3e3" stroke="#c92a2a" stroke-width="2"/>` +
      note(240, 70, 'deadzone') + note(40, 140, '0  (-1.0)') + note(240, 165, '128  (0.0)') + note(440, 140, '255  (+1.0)') +
      arrow(240, 195, 240, 175).replace('stroke="#333"', 'stroke="#c92a2a"') + note(240, 212, 'ignored'),
    practical: {
      task: 'Write norm(raw, deadzone). Convert raw (0 to 255) to v = (raw - 128) / 128. If abs(v) is within the deadzone return 0.0. Otherwise return the sign of v times (abs(v) - deadzone) / (1 - deadzone).',
      starter: 'def norm(raw, deadzone):\n    # your code here\n    pass\n\nprint(norm(128, 0.1))\nprint(norm(0, 0.1))\nprint(round(norm(255, 0.1), 2))\n',
      solution: 'def norm(raw, deadzone):\n    v = (raw - 128) / 128\n    a = abs(v)\n    if a <= deadzone:\n        return 0.0\n    sign = 1 if v > 0 else -1\n    return sign * (a - deadzone) / (1 - deadzone)\n\nprint(norm(128, 0.1))\nprint(norm(0, 0.1))\nprint(round(norm(255, 0.1), 2))\n',
      expected: '0.0\n-1.0\n0.99'
    }
  },
  {
    id: 'signing',
    title: '10. Signing requests with HMAC (knight-music)',
    text: [
      "Your music admin website uploads songs straight from the browser to a storage bucket. The bucket must know the request really came from you, so each request is signed.",
      "The signature is made with HMAC and SHA 256. You mix a secret key with the date, the region and the service, one step at a time, and the final result is the signing key. That chain is in your sigv4 file.",
      "Important security lesson: a secret key must never be published in a public repository or sent to strangers. Anyone with the key can act as you. Keep keys in settings or secrets, and give them the smallest permissions possible."
    ],
    diagram: () => defs +
      box(10, 20, 150, 36, '"AWS4" + secret', '#fff3bf') + arrow(160, 38, 195, 38) +
      box(195, 20, 90, 36, 'HMAC(day)') + arrow(285, 38, 315, 38) + box(315, 20, 100, 36, 'HMAC(region)') +
      arrow(365, 56, 365, 90) + box(300, 90, 130, 36, 'HMAC(service)') + arrow(300, 108, 250, 108) +
      box(110, 90, 140, 36, 'HMAC("aws4_request")') + arrow(180, 126, 180, 160) +
      box(100, 160, 160, 40, 'signing key', '#d3f9d8'),
    practical: {
      task: 'Write signing_key(secret, day, region, service). Start with the bytes of "AWS4" + secret. Then for each of day, region, service and "aws4_request", replace the key with hmac.new(key, part.encode(), hashlib.sha256).digest(). Return the final key.',
      starter: 'import hmac, hashlib\n\ndef signing_key(secret, day, region, service):\n    # your code here\n    return b""\n\nprint(signing_key("secret", "20261223", "auto", "s3").hex()[:16])\n',
      solution: 'import hmac, hashlib\n\ndef signing_key(secret, day, region, service):\n    key = ("AWS4" + secret).encode()\n    for part in (day, region, service, "aws4_request"):\n        key = hmac.new(key, part.encode(), hashlib.sha256).digest()\n    return key\n\nprint(signing_key("secret", "20261223", "auto", "s3").hex()[:16])\n',
      expected: '8c48b41bac9431be'
    }
  },
  {
    id: 'packets',
    title: '11. Streaming in packets (phone-cast)',
    text: [
      "Phone Cast sends your laptop screen to your phone over the network. A video frame is far too big for one network message, so the server cuts the data into small packets of twelve hundred bytes, safely under the size Wi Fi allows.",
      "Each packet carries a number so the phone can put them back in order and notice a missing one. UDP is used because it is fast and does not wait for lost packets, which is what you want for live video.",
      "Cutting a list into chunks is a pattern you will use again and again."
    ],
    diagram: () => defs +
      box(15, 85, 90, 44, 'frame', '#fff3bf') + arrow(105, 107, 140, 107) +
      box(140, 30, 70, 34, '#0  1200') + box(215, 30, 70, 34, '#1  1200') + box(290, 30, 70, 34, '#2  1200') +
      box(140, 148, 70, 34, '#3  1200') + box(215, 148, 70, 34, '#4  200', '#ffe3e3') +
      arrow(360, 47, 400, 90) + arrow(285, 165, 400, 125) + box(395, 85, 75, 44, 'phone', '#d3f9d8') +
      note(325, 108, 'UDP', 'middle'),
    practical: {
      task: 'Write split_packets(data, size=1200) that returns a list of (number, chunk) pairs, with numbers starting at 0. For 5000 bytes there should be 5 packets, and the last one should hold 200 bytes.',
      starter: 'def split_packets(data, size=1200):\n    # your code here\n    pass\n\npackets = split_packets(b"x" * 5000)\nprint(len(packets))\nprint(len(packets[-1][1]))\n',
      solution: 'def split_packets(data, size=1200):\n    packets = []\n    for i in range(0, len(data), size):\n        packets.append((i // size, data[i:i + size]))\n    return packets\n\npackets = split_packets(b"x" * 5000)\nprint(len(packets))\nprint(len(packets[-1][1]))\n',
      expected: '5\n200'
    }
  },
  {
    id: 'states',
    title: '12. State machines: a download manager (comet-browser)',
    text: [
      "A download in your Comet browser is always in one state: queued, running, paused, done or failed. Events like start, pause, resume, finish and error move it from one state to another.",
      "Writing this as a table of allowed moves is called a state machine. It stops impossible things, like resuming a download that is already finished, and it makes the code easy to test.",
      "In Kotlin you would write this with a when expression, and in Python a dictionary of transitions does the same job."
    ],
    diagram: () => defs +
      box(10, 90, 90, 40, 'queued', '#fff3bf') + arrow(100, 110, 150, 110) + note(125, 102, 'start') +
      box(150, 90, 100, 40, 'running') + arrow(250, 100, 310, 60) + box(310, 30, 100, 40, 'paused') +
      arrow(330, 70, 250, 95).replace('stroke="#333"', 'stroke="#3b5bdb"') + note(300, 95, 'resume') +
      arrow(250, 120, 310, 160) + note(260, 160, 'finish') + box(310, 150, 100, 40, 'done', '#d3f9d8') +
      arrow(200, 130, 200, 180) + box(150, 180, 100, 34, 'failed', '#ffe3e3') + note(224, 158, 'error', 'start'),
    practical: {
      task: 'Write step(state, event). Return the new state from the TRANSITIONS table, or the same state if that move is not allowed. Notice that the second "start" is not allowed while paused.',
      starter: 'TRANSITIONS = {\n    ("queued", "start"): "running",\n    ("running", "pause"): "paused",\n    ("paused", "resume"): "running",\n    ("running", "finish"): "done",\n    ("running", "error"): "failed",\n}\n\ndef step(state, event):\n    # your code here\n    pass\n\nstate = "queued"\nfor event in ["start", "pause", "start", "resume", "finish"]:\n    state = step(state, event)\n    print(state)\n',
      solution: 'TRANSITIONS = {\n    ("queued", "start"): "running",\n    ("running", "pause"): "paused",\n    ("paused", "resume"): "running",\n    ("running", "finish"): "done",\n    ("running", "error"): "failed",\n}\n\ndef step(state, event):\n    return TRANSITIONS.get((state, event), state)\n\nstate = "queued"\nfor event in ["start", "pause", "start", "resume", "finish"]:\n    state = step(state, event)\n    print(state)\n',
      expected: 'running\npaused\npaused\nrunning\ndone'
    }
  },
  {
    id: 'versions',
    title: '13. Releases and version numbers (GitHub Actions)',
    text: [
      "Several of your repos build apps automatically with GitHub Actions. Every push runs the workflow, which builds the APK or installer and attaches it to a release with a version tag like v one point zero point seven.",
      "A version has three numbers: major, minor and patch. Raise the patch for a bug fix, the minor for a new feature, and the major when you break compatibility. Raising one resets the numbers to its right to zero.",
      "Version numbers tell users and other programs what changed, so it is worth writing a small function to handle them."
    ],
    diagram: () => defs +
      box(40, 70, 100, 60, '1', '#d3f9d8') + box(190, 70, 100, 60, '0', '#fff3bf') + box(340, 70, 100, 60, '9', '#ffe3e3') +
      note(90, 55, 'major') + note(240, 55, 'minor') + note(390, 55, 'patch') +
      note(90, 150, 'breaking change') + note(240, 150, 'new feature') + note(390, 150, 'bug fix') +
      note(240, 190, 'tag:  v1.0.9'),
    practical: {
      task: 'Write bump(version, part). Split the text on dots. For "major" return major+1.0.0, for "minor" return major.minor+1.0, otherwise add one to patch.',
      starter: 'def bump(version, part):\n    # your code here\n    pass\n\nprint(bump("1.0.9", "patch"))\nprint(bump("1.0.9", "minor"))\nprint(bump("1.0.9", "major"))\n',
      solution: 'def bump(version, part):\n    major, minor, patch = [int(n) for n in version.split(".")]\n    if part == "major":\n        return f"{major + 1}.0.0"\n    if part == "minor":\n        return f"{major}.{minor + 1}.0"\n    return f"{major}.{minor}.{patch + 1}"\n\nprint(bump("1.0.9", "patch"))\nprint(bump("1.0.9", "minor"))\nprint(bump("1.0.9", "major"))\n',
      expected: '1.0.10\n1.1.0\n2.0.0'
    }
  },
  {
    id: 'presets',
    title: '14. Fitting settings to the machine (lean-droid)',
    text: [
      "LeanDroid runs Android games on a Windows PC, and its description says it offers presets sized to your PC. A weak laptop and a gaming desktop need different settings.",
      "The program reads facts about the machine, like memory and processor cores, and then decides. This is the if, elif, else idea from the decisions lesson, used in a real product.",
      "Your LeanDroid code is written in Go. The logic is the same in any language, so learn the idea once and you can write it in Go, Kotlin, C sharp or Python."
    ],
    diagram: () => defs +
      box(20, 85, 130, 50, 'RAM + cores', '#fff3bf') + arrow(150, 110, 200, 110) +
      box(200, 85, 110, 50, 'decide') +
      arrow(310, 95, 370, 45) + box(370, 25, 100, 40, 'high', '#d3f9d8') +
      arrow(310, 110, 370, 110) + box(370, 90, 100, 40, 'medium', '#fff3bf') +
      arrow(310, 125, 370, 175) + box(370, 155, 100, 40, 'low', '#ffe3e3'),
    practical: {
      task: 'Write pick_preset(ram_gb, cores). Return "high" for 16 GB or more and 8 cores or more, "medium" for 8 GB or more and 4 cores or more, otherwise "low".',
      starter: 'def pick_preset(ram_gb, cores):\n    # your code here\n    pass\n\nprint(pick_preset(32, 12))\nprint(pick_preset(8, 4))\nprint(pick_preset(4, 2))\n',
      solution: 'def pick_preset(ram_gb, cores):\n    if ram_gb >= 16 and cores >= 8:\n        return "high"\n    if ram_gb >= 8 and cores >= 4:\n        return "medium"\n    return "low"\n\nprint(pick_preset(32, 12))\nprint(pick_preset(8, 4))\nprint(pick_preset(4, 2))\n',
      expected: 'high\nmedium\nlow'
    }
  },
  {
    id: 'scan',
    title: '15. Finding games and apps (PC-STATION-, phonepad)',
    text: [
      "Your PCStation launcher finds Steam, Epic and other games and shows them with covers. To do that it first scans folders and sorts the files it finds.",
      "Grouping files by their extension is the first step: programs end in exe, shortcuts in lnk, pictures in png. A dictionary of lists is the natural tool, with the extension as the key.",
      "The launcher itself is a Python program that shows a web page in its own window, and your phonepad project connects phones to it as controllers. Python, web pages and networking all meet in one product."
    ],
    diagram: () => defs +
      box(15, 85, 110, 50, 'folder scan', '#fff3bf') + arrow(125, 110, 165, 110) +
      box(165, 85, 120, 50, 'group by .ext') +
      arrow(285, 95, 340, 40) + box(340, 20, 130, 40, '.exe  games', '#d3f9d8') +
      arrow(285, 110, 340, 110) + box(340, 90, 130, 40, '.lnk  shortcuts', '#fff3bf') +
      arrow(285, 125, 340, 180) + box(340, 160, 130, 40, '.png  covers', '#e8f0fe'),
    practical: {
      task: 'Write group_by_extension(names). Return a dictionary where each key is a lowercase extension and each value is the list of file names with that extension, in the original order. Use rsplit(".", 1).',
      starter: 'files = ["witcher.exe", "cover.png", "halo.exe", "readme.txt", "mario.lnk", "icon.png"]\n\ndef group_by_extension(names):\n    # your code here\n    pass\n\ng = group_by_extension(files)\nprint(sorted(g))\nprint(g["exe"])\n',
      solution: 'files = ["witcher.exe", "cover.png", "halo.exe", "readme.txt", "mario.lnk", "icon.png"]\n\ndef group_by_extension(names):\n    groups = {}\n    for n in names:\n        ext = n.rsplit(".", 1)[-1].lower()\n        groups.setdefault(ext, []).append(n)\n    return groups\n\ng = group_by_extension(files)\nprint(sorted(g))\nprint(g["exe"])\n',
      expected: "['exe', 'lnk', 'png', 'txt']\n['witcher.exe', 'halo.exe']"
    }
  }
);

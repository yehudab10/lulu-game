// features/apps/starter.js — 📲 the THREE apps on a Kumquat + SEVEN examples that are NOT on the phone (roadmap 63,
// stage 1). Each one is a short text in Pip (lang.js) — the SAME kind of text a player's app will be — so they are the
// proof that the box is big enough, the things the Workshop will start from (stage 2), and the examples in
// 3d/docs/apps-sdk.md. No imports: node tests run them.
//
// A row: id (k.<name>: "k." = made by Kumquat) · v · blurb (one line in the list) · src. The name, the icon and the "about" line are in the app's own first lines.
// Rules for an app here: it reads the game only through the SDK table; it must still make sense when she says no to what
// it asks to see (the read gives `nothing`); nothing in it earns, spends or moves a coin (scripts/tests3d/appscoins.js).

const notes = `
app "Notes"
icon "list" "#E8B93C"
about "Little notes that stay on your phone."

var notes = []
var draft = ""
var quick = ["Buy milk", "Call Ima", "Get gas", "Pay the ticket", "Pick up the cleaning", "Wash the car"]

on open
  notes = store.get("notes", [])
end

function add(what)
  var t = string.trim(what)
  if t ~= "" and #notes < 40 then
    list.insert(notes, 1, t)
    store.set("notes", notes)
  end
  return #notes
end

screen main
  input draft, "Write a note"
  button "Add note", "primary" do
    add(draft)
    draft = ""
  end
  if #notes == 0 then
    text "Nothing here yet. Type one above, or pick a quick one.", "dim"
  end
  for each n, i in notes do
    row n -> note(i)
  end
  line
  text "Quick notes", "dim"
  columns 2 do
    for each w in quick do
      button w, "small" do
        add(w)
      end
    end
  end
  text #notes .. " of 40 notes", "dim center"
end

screen note(i)
  title "Note"
  text notes[i], "big"
  button "Done with it", "danger" do
    list.remove(notes, i)
    store.set("notes", notes)
    back
  end
  button "Keep it", "quiet" do
    back
  end
end
`;

const calc = `
app "Calculator"
icon "plus" "#5C6B7A"
about "Adds, takes away, times and divides."

var shown = "0"
var acc = nothing
var op = ""
var fresh = true
var keys = ["7", "8", "9", "/", "4", "5", "6", "x", "1", "2", "3", "-", "0", ".", "=", "+"]

function value()
  if string.sub(shown, #shown) == "." then
    return num(shown .. "0")
  end
  return num(shown)
end

function digit(d)
  if fresh then
    shown = d
    fresh = false
  elseif shown == "0" then
    shown = d
  elseif #shown < 12 then
    shown = shown .. d
  end
  return shown
end

function point()
  if fresh then
    shown = "0."
    fresh = false
  elseif not string.has(shown, ".") then
    shown = shown .. "."
  end
  return shown
end

-- do the sum that is waiting
function work()
  var b = value()
  if acc == nothing or b == nothing then
    acc = b
    return acc
  end
  if op == "+" then
    acc = acc + b
  elseif op == "-" then
    acc = acc - b
  elseif op == "x" then
    acc = acc * b
  elseif op == "/" then
    if b == 0 then
      acc = nothing
      op = ""
      shown = "Can't divide by 0"
      fresh = true
      return nothing
    end
    acc = acc / b
  end
  acc = math.round(acc, 6)
  shown = str(acc)
  return acc
end

function tap(k)
  if k == "." then
    point()
  elseif k == "=" then
    if op ~= "" then
      work()
      op = ""
    end
    fresh = true
  elseif k == "+" or k == "-" or k == "x" or k == "/" then
    if op ~= "" and not fresh then
      work()
    else
      acc = value()
    end
    op = k
    fresh = true
  else
    digit(k)
  end
  return k
end

screen main
  text op == "" and " " or (acc .. " " .. op), "dim right"
  text shown, "huge right"
  columns 4 do
    for each k in keys do
      button k do
        tap(k)
      end
    end
  end
  button "Clear", "quiet" do
    shown = "0"
    acc = nothing
    op = ""
    fresh = true
  end
end
`;

const stopwatch = `
app "Stopwatch"
icon "clock" "#F26B5B"
about "Time a lap around the block."

var running = false
var began = 0
var kept = 0
var laps = []
var beat = 0

function total()
  if running then
    return kept + time.now() - began
  end
  return kept
end

function face(t)
  var m = math.floor(t / 60)
  return m .. ":" .. string.pad(string.fmt(t - m * 60, 1), 4, "0")
end

every 0.1 do
  beat = beat + 1
end

screen main
  text face(total()), "huge center"
  columns 2 do
    button running and "Stop" or "Start", "primary" do
      if running then
        kept = total()
        running = false
      else
        began = time.now()
        running = true
      end
    end
    button running and "Lap" or "Reset" do
      if running then
        if #laps < 30 then
          list.insert(laps, 1, total())
        end
      else
        kept = 0
        laps = []
      end
    end
  end
  for each t, i in laps do
    row "Lap " .. (#laps - i + 1), "", face(t)
  end
end
`;

const gas = `
app "Pump Finder"
icon "fuel" "#58B368"
about "The nearest pump the car you're driving can use, and what a fill-up costs right now. Tap one to put your ping on it."

var showAll = false
var said = ""

screen main
  var pumps = list.sort(world.fuel(), "far")
  var mine = list.where(pumps, "fits", true)
  if #pumps == 0 then
    text "No pumps on your Map yet. Drive past one and it shows up here.", "dim"
  elseif #mine == 0 then
    text "Get in a car, and the pumps it can use come first.", "dim"
    mine = pumps
  else
    if mine[1].fill == 0 then
      text "Your tank is full.", "big good"
    else
      text "A fill-up now: " .. mine[1].fill .. " coins", "big"
    end
    text "It costs the same at every pump your car can use (a full tank from empty: " .. mine[1].full .. ").", "dim"
    toggle showAll, "Show the ones my car can't use too"
    if showAll then
      mine = pumps
    end
  end
  if said ~= "" then
    text said, "good"
  end
  for each s in mine do
    row s.name, s.kind == "charge" and "Charger" or "Gas", s.far == nothing and "" or (s.far .. " m") do
      if map.ping(s.place) then
        said = "Pinged: " .. s.name
      else
        said = "To ping a pump, let this app see your map (the i button)."
      end
    end
  end
end
`;

const errands = `
app "Ima's List Helper"
icon "check" "#F2994A"
about "Ima's list for today, with what is left."

screen main
  var es = day.errands()
  if es == nothing then
    text "Let this app see your errands (the i button) and Ima's list shows up here.", "dim"
  elseif #es == 0 then
    text "No list from Ima right now.", "big center"
    text "When she sends one, it shows up here.", "dim center"
  else
    var left = len(list.where(es, "done", false))
    if left == 0 then
      text "All done. Go tell Ima!", "big good"
    else
      text left .. " to go", "big"
    end
    progress #es - left, #es
    for each e in es do
      row e.text, e.total > 1 and (e.progress .. " of " .. e.total) or "", e.done and "Done" or "To do"
    end
  end
end
`;

const record = `
app "Tickets & Points"
icon "badge" "#4A90D9"
about "Your licence points, camera tickets and City Hall bills in one place."

screen main
  var p = record.points()
  if p == nothing then
    text "Let this app see your record (the i button) and it all shows up here.", "dim"
  else
    var stars = record.stars()
    var ts = list.where(record.tickets(), "owed", true)
    var bs = record.bills()
    text "Licence", "bold"
    text p.points .. " of " .. p.limit .. " points", p.points >= p.limit - 3 and "big warn" or "big"
    progress p.points, p.limit
    if p.suspended then
      text "Suspended: " .. p.daysLeft .. " days left", "bad"
    end
    if stars > 0 then
      text "Wanted right now: " .. stars .. " stars", "bad"
    end
    line
    text "Camera tickets to pay: " .. #ts, "bold"
    for each t in ts do
      row t.where, t.mph .. " in a " .. t.limit, t.fine .. " coins"
    end
    text "City Hall bills: " .. #bs, "bold"
    for each b in bs do
      row b.what, b.kind, b.amount .. " coins"
    end
    line
    text "Owed in all: " .. (list.sum(ts, "fine") + list.sum(bs, "amount")) .. " coins", "big"
  end
end
`;

const coach = `
app "Coach Times"
icon "bus" "#2FA6A0"
about "When the next Mazel Trails coach leaves each stop."

var beat = 0

every 1 do
  beat = beat + 1
end

function clock(s)
  var m = math.floor(s / 60)
  return m .. ":" .. string.pad(str(math.floor(s - m * 60)), 2, "0")
end

screen main
  var c = world.coach()
  if c.running then
    text "A ride is " .. c.price .. " coins. Your car stays where it is.", "dim"
    for each s in c.stops do
      row s.name, "to " .. s.to, s.boarding and "Boarding" or clock(s.leavesIn)
    end
  elseif c.why == "shabbos" or c.why == "yomtov" then
    text "No coaches today.", "big center"
    text "They run again after Shabbos and Yom Tov.", "dim center"
  elseif c.why == "friday" then
    text "The last coach has gone.", "big center"
    text "Friday afternoon they stop early.", "dim center"
  else
    text "The coach isn't running right now.", "big center"
  end
end
`;

const cars = `
app "My Cars"
icon "car" "#7A6FD6"
about "Where each of your cars is, and how it's doing."

screen main
  var mine = cars.list()
  if mine == nothing then
    text "Let this app see your cars (the i button) and they show up here.", "dim"
  elseif #mine == 0 then
    text "No cars to show right now.", "dim"
  else
    for each c in mine do
      row c.name, c.where, c.fuel == nothing and "" or (c.fuel .. "%") -> car(c)
    end
  end
end

screen car(c)
  title c.name
  text c.name, "big"
  text c.where, "dim"
  if c.impounded then
    text "At the impound lot.", "bad"
  end
  if c.driving then
    text "You're driving it now.", "good"
  end
  if c.fuel ~= nothing then
    text "Fuel: " .. c.fuel .. "%", c.fuel < 20 and "warn" or ""
    progress c.fuel, 100
  end
  if c.dirt ~= nothing then
    text "Dirt: " .. c.dirt .. "%", c.dirt > 60 and "warn" or ""
    progress c.dirt, 100
  end
  if c.dents > 0 then
    text "Dents: " .. c.dents, "warn"
  else
    text "No dents.", "dim"
  end
  button "Back", "quiet" do
    back
  end
end
`;

const ttt = `
app "Tic-tac-toe"
icon "dice" "#C264B8"
about "You are X, the phone is O. Three in a row wins."

var b = ["", "", "", "", "", "", "", "", ""]
var over = ""
var level = "Hard"
var score = { you = 0, phone = 0, draws = 0 }
var rows = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 4, 7], [2, 5, 8], [3, 6, 9], [1, 5, 9], [3, 5, 7]]

on open
  score = store.get("score", score)
end

function winner()
  for each r in rows do
    if b[r[1]] ~= "" and b[r[1]] == b[r[2]] and b[r[2]] == b[r[3]] then
      return b[r[1]]
    end
  end
  for each c in b do
    if c == "" then
      return ""
    end
  end
  return "draw"
end

-- the square that finishes a row for one side, or nothing
function finish(who)
  for each r in rows do
    var n = 0
    var gap = nothing
    for each i in r do
      if b[i] == who then
        n = n + 1
      elseif b[i] == "" then
        gap = i
      end
    end
    if n == 2 and gap ~= nothing then
      return gap
    end
  end
  return nothing
end

function phoneMove()
  var m = nothing
  if level == "Hard" then
    m = finish("O")
    if m == nothing then
      m = finish("X")
    end
    if m == nothing and b[5] == "" then
      m = 5
    end
  end
  if m == nothing then
    var free = []
    for i = 1, 9 do
      if b[i] == "" then
        list.add(free, i)
      end
    end
    m = free[math.random(#free)]
  end
  b[m] = "O"
  return m
end

function settle()
  var w = winner()
  if w == "" then
    return false
  end
  over = w
  if w == "X" then
    score.you = score.you + 1
    sound.play("reward")
  elseif w == "O" then
    score.phone = score.phone + 1
    sound.play("nope")
  else
    score.draws = score.draws + 1
  end
  store.set("score", score)
  return true
end

function play(i)
  if over ~= "" or b[i] ~= "" then
    return false
  end
  b[i] = "X"
  if not settle() then
    phoneMove()
    settle()
  end
  return true
end

screen main
  if over == "X" then
    text "You win!", "big good center"
  elseif over == "O" then
    text "The phone wins.", "big bad center"
  elseif over == "draw" then
    text "A draw.", "big center"
  else
    text "Your turn. You are X.", "big center"
  end
  columns 3 do
    for i = 1, 9 do
      button b[i] == "" and " " or b[i] do
        play(i)
      end
    end
  end
  button "New game", "primary" do
    b = ["", "", "", "", "", "", "", "", ""]
    over = ""
  end
  pick level, ["Easy", "Hard"]
  text "You " .. score.you .. " - Phone " .. score.phone .. " - Draws " .. score.draws, "dim center"
end
`;

const bubbe = `
app "Ask Bubbe"
icon "talk" "#8D6E63"
about "Ask a yes-or-no question. Bubbe always has an answer."

var answers = ["Of course, sheifele.", "Not on an empty stomach.", "Ask your mother.", "With that attitude? No.", "Yes. And take a sweater.", "We'll see.", "Absolutely not. Have a cookie.", "What's the rush? Sit.", "From your mouth to the bank.", "If you call me more often, yes.", "No, but you'll do it anyway.", "Yes, and tell them I said so.", "Eat first. Then decide.", "It couldn't hurt.", "Better you shouldn't ask."]
var said = ""
var thinking = false

screen main
  icon "talk", "#8D6E63"
  text "Think of a yes-or-no question.", "center"
  if thinking then
    text "Bubbe is thinking...", "big center dim"
  elseif said == "" then
    text "Then ask.", "big center dim"
  else
    text said, "big center"
  end
  button thinking and "..." or "Ask Bubbe", "primary" do
    if not thinking then
      thinking = true
      sound.play("tick")
      after 0.9 do
        thinking = false
        said = answers[math.random(#answers)]
        sound.play("pick")
      end
    end
  end
end
`;

const row = a => Object.assign(a, { src: a.src.trim() + "\n" });
/** ON THE PHONE: three, each one useful in the game and none a copy of something the phone already does (the owner,
 *  2026-12-08: no clutter). They fit a Kumquat 7's four places with one to spare. */
export const STARTER = [
    { id: "k.gas", v: 1, blurb: "The nearest pump for your car", src: gas },
    { id: "k.record", v: 1, blurb: "Points, tickets and bills", src: record },
    { id: "k.notes", v: 1, blurb: "Notes that stay on your phone", src: notes },
].map(row);
/** NOT on the phone: examples. They prove the box and the screen kit in the tests, they are the worked examples in
 *  3d/docs/apps-sdk.md, and the Workshop (stage 2) offers them as things to start from. */
export const EXAMPLES = [
    { id: "k.calc", v: 1, blurb: "Sums, quickly", src: calc },
    { id: "k.errands", v: 1, blurb: "What's left on Ima's list", src: errands },
    { id: "k.stopwatch", v: 1, blurb: "Time a lap around the block", src: stopwatch },
    { id: "k.coach", v: 1, blurb: "When the next coach leaves", src: coach },
    { id: "k.cars", v: 1, blurb: "Where your cars are", src: cars },
    { id: "k.ttt", v: 1, blurb: "You against the phone", src: ttt },
    { id: "k.bubbe", v: 1, blurb: "She always has an answer", src: bubbe },
].map(row);
export const ALL = STARTER.concat(EXAMPLES);

"""Story Mode "Back in Five Minutes": three voices each for Lulu, Dina, Bubbe, Mirel, made from descriptions, nobody's own voice, no recording as a model.
python five-cast.py seed[,seed…] [who …]   → takes/five/<who>_<seed>.wav      Run it in the working folder of setup.sh; what's there already is skipped."""
import sys,os,glob,time
R="Plain American English from Brooklyn, natural, no put-on accent. Sounds like a real private conversation somebody happened to record: uneven, quick to answer, words run together, never reading aloud, never a narrator, not a cartoon."
S="Standard American English, no regional accent at all, natural and unaffected. Sounds like a real private conversation somebody happened to record: never reading aloud, never a narrator, not a cartoon, not a machine."
WHO=dict(
 lulub=f"A lively young woman of twenty at the wheel of her car, talking to her little sister in the back. Bright, warm, slightly rough voice, talks before she thinks, loud when she's happy, suddenly small when something is bad. {R}",
 luluc=f"A young woman of twenty-one with a medium-low, slightly husky, easygoing voice, a laugh just under it, a little out of breath, tumbling over her words. When it gets serious she goes quiet and mumbles. {R}",
 lulud=f"A girl of nineteen, open and excitable, with a clear, light, quick voice that jumps up when she is surprised. Honest, a bit clumsy, no irony. {R}",
 lulue=f"A young woman of twenty-two with an easy, medium-low, slightly rough voice, talking over her shoulder while she drives. Warm, distracted, a bit tired, starts a sentence before she knows the end of it. {R}",
 luluf=f"A young woman of twenty with a bright, warm, normal speaking voice in the middle range, friendly and quick, on the phone with her grandmother in the middle of the night, half awake, a little confused, still nice about it. {R}",
 dinab=f"A real little girl of six in the back seat, stubborn, matter-of-fact, with a small, slightly hoarse voice. She has one question and doesn't let go of it. She talks to her big sister, not to an audience. {R}",
 dinac=f"A small girl of five with a light, clear, airy child's voice, serious and curious, a little slow while she thinks, then very sure. Never cute on purpose. {R}",
 dinad=f"A tomboyish seven-year-old girl with a husky, surprisingly low, dry little voice, deadpan and suspicious, like a tiny detective who doesn't believe her big sister. Short, flat, quick. {R}",
 bubbea=f"A warm grandmother of eighty-two on the telephone, talking fast and without a break, bossy, loving, always in the middle of a story, a full, slightly worn voice with a smile in it. {R}",
 bubbeb=f"A small, busy old woman of eighty-one with a bright, slightly hoarse voice, quick and impatient, ordering everybody around because she loves them, interrupting herself. {R}",
 bubbec=f"An old woman of eighty-three with a low, soft, round voice, chatty and cozy, gossiping in her kitchen, hurrying along, then forgetting what she wanted to say. {R}",
 mirela=f"A clear-headed woman of eighty-three with a dry, low, slightly worn alto voice. Short sentences, brisk and exact, used to telling people what to do with the car. Not weak, not frail, not mean. She says serious things as if they were nothing. {R}",
 mirelb=f"An old woman of eighty-three with a light, firm, slightly grainy voice, upright and very polite, plain as a schoolteacher on her day off, unhurried but never slow. She doesn't explain and doesn't complain. {R}",
 mirelc=f"A woman of eighty with a warm but matter-of-fact, medium-deep, dry voice, amused at herself, close by in the passenger seat, talking half to the windshield. Tired tonight, but quick. {R}",
 # the others of chapters 1 and 2
 imaa=f"A mother of forty-five, half asleep on the kitchen chair and pretending she isn't. An easy, medium-low, slightly rough voice, warm, practical, a bit hoarse from the night; she asks the next question before the answer comes. {R}",
 imab=f"A tired, warm mother of forty-four with a medium-low, slightly husky, soft voice, late at night, keeping it down because somebody is sleeping. Practical, says things twice. {R}",
 fraidya=f"A nosy, nervous woman of sixty-five with a full, middle-low, brassy, slightly nasal, carrying voice, a chest voice, not high, calling across the street, always with one excuse too many. {R}",
 fraidyb=f"A big, loud woman of seventy with a bright brassy voice, flustered, calling from her window and hiding something badly. {R}",
 leibisha=f"A delighted old man of eighty-four with a high, thin, cracked, cheerful voice, very friendly and already leaving, never quite finishing. {R}",
 leibishb=f"A sprightly old gentleman of eighty-four with a light, dry, wheezy tenor voice, full of compliments, in a hurry to be somewhere else. {R}",
 zaidya=f"A very old man of eighty-eight with a deep, slow, gravelly voice, just woken up in his armchair, three words at a time. {R}",
 zaidyb=f"A sleepy grandfather of eighty-six with a low, mumbling, woolly, kind voice, answering late from the next room. {R}",
 bathrobea=f"A man of fifty with a flat, stuffy, middle-low voice, standing in the street in his bathrobe in the middle of the night, caught and embarrassed, trying to sound normal. {R}",
 # shouts: a voice can't be talked into them out of a quiet take
 mirelx=f"A clear-headed woman of eighty-three with a dry, low, slightly worn alto voice, standing in the street at night in the rain and SHOUTING at the top of her voice to somebody on the top floor of a tall building. Long, loud, cracked shouts, impatient, no fear. {R}",
 # (and lower still: getzb and man_5 sit at 235 to 240 Hz, where one hears a woman. No exclamation marks in what they say here either)
 getzc=f"A heavyset man of fifty-five with a deep, rough baritone, a low chest voice, worn out and worried, out of breath, talking low and fast to somebody next to him because he has no time. {R}",
 getzd=f"A big, tired baker of fifty with a low, gravelly bass-baritone voice, anxious, warm, mumbling a little, words tumbling after each other. A deep man's voice throughout. {R}",
 manb=f"A stubborn, good-natured man of forty-five with a deep, round, slow baritone, a low chest voice, standing in his spot, perfectly calm and perfectly sure he's right. {R}",
 # chapter 4: Bunim, who has been waiting his turn since Chanukah 1961. Nobody to laugh at
 bunima=f"A small, neat old man of eighty-four with a light, dry, careful tenor voice, gone thin with age. Formal and kind, chooses each word, leaves a little space after it, a bit ashamed to be taking up anybody's time. Quiet, never comic, never whining. {R}",
 bunimb=f"A gentle old shopkeeper of eighty-four with a soft, medium-low, slightly husky man's voice, polite the way people used to be, a small smile in it, embarrassed about himself, speaking low because it is the middle of the night. Not comic, not a storyteller. {R}",
 bunimc=f"A thoughtful man of eighty-two with a warm, worn, slightly trembling baritone, slow to begin and then very exact, tender when he remembers something and quick to excuse himself. Speaks to one young person right next to him. {R}",
 # chapter 5: Mendel, Zaidy at twenty, one line. (Calm and low on purpose: a man told to be excited comes out as high as a woman)
 mendela=f"A young man of twenty-one with an easy, warm baritone, a full chest voice, relaxed and sure of himself, at the wheel of his first car, a smile in it, calling something cheerful over his shoulder. {R}",
 mendelb=f"A good-natured young man of twenty-two with a deep, slightly rough, slow voice, a grown man's chest voice, confident, showing off a little, calling out of a car window. {R}",
 # (again, lower: a voice told to be high or to shout comes out as a child's, 500 Hz)
 getzb=f"A heavyset baker of fifty-two next to his broken-down truck, a man's full chest voice, a baritone, cracked and out of breath, close to tears, pleading, talking much too fast, starting the next sentence before the last one is done. A grown man. {R}",
 cookb=f"A large, hearty kitchen cook of fifty-five, a woman with a very deep, hoarse, smoky contralto chest voice, calling the news back over her shoulder into the kitchen, thrilled. Loud but low. {R}",
 brideb=f"A grown woman of twenty-two at her own wedding, a warm, medium-low, easy voice, out of breath from dancing, happy, hoarse from singing along, everything at once, talking to one person right in front of her. {R}",
 drivewayb=f"An indignant woman of sixty leaning out of her window above her driveway, a low, rough, carrying chest voice, annoyed, not shrill. {R}",
 mirelz=f"A tough old woman of eighty-three with a dry, deep, worn, almost manly alto voice, standing down in the street in the rain and SHOUTING short orders up to somebody at the top of a tall building. Long loud chest shouts, impatient, never shrill, never high. {R}",
 mirely=f"A tough, clear-headed old woman of eighty-three with a dry, low, worn alto voice, down in the street in the rain, SHOUTING one word up to the top of a tall building, loud and long, with a hard clear SH at the end. {R}",
 # who only comes into chapter 2 or 3
 booth=f"A bored man of sixty alone in a parking lot booth at two in the morning, talking through a small sliding window. A flat, tired, dry, middle-low voice, not unfriendly, says the price and nothing else. {R}",
 malka=f"A friendly, unhurried parking officer, a woman of forty-eight, with a firm, sunny, middle-range, slightly nasal voice. She calls everybody sweetheart and writes the ticket anyway. {R}",
 bubby=f"A small, round old woman of eighty-eight on a park bench, feeding pigeons, with a high, thin, creaky, cozy voice, slow, content, a bit deaf, repeating things as if they were news. {R}",
 man=f"A stubborn, good-natured man of forty-five standing in an empty parking spot with his arms spread, a loud, round, middle-range voice, perfectly sure he's right. {R}",
 driveway=f"An indignant woman of fifty-five calling down from her window to a car that is blocking her driveway, a sharp, loud, high-strung voice. {R}",
 sheets=f"A brisk, exasperated woman of thirty-eight hanging out laundry in her yard, calling out to somebody who is about to run through it, a strong, dark, quick voice, giving up in the middle. {R}",
 # chapter 6: the man in the bagel (calm and low, no exclamation marks: README) and the car's radio
 bagelmana=f"An elderly gentleman of seventy-eight with a calm, low, soft baritone, a chest voice, slightly worn, courteous, asking a stranger a small everyday question on a train platform. Nothing surprises him. He never raises his voice. {R}",
 bagelmanb=f"A polite old man of eighty with a low, dry, mild voice, a little sandy, relaxed, speaking quietly to the person next to him while he waits for a train he knows will come. A man's deep voice throughout. {R}",
 bagelmanc=f"A courteous man of seventy-five with a warm, deep, even bass-baritone, a little slow, very ordinary, pleased with the answer he gets and not in any hurry. Speaks low. {R}",
 radioa=f"A man of fifty-five who reads the traffic on a small local radio station at night, with a low, dry, easygoing baritone, a bit tired, close to the microphone, talking to people he likes. No announcer's tone. {R}",
 radiob=f"A woman of fifty who does the traffic on a small local radio station, with a low, dry, slightly smoky voice, unimpressed and friendly, close to the microphone. No announcer's tone. {R}",
 # season 2 (docs/next/home/voices.md): ten people of one house. Nobody may sound like somebody the player already knows. Platz has no Brooklyn in her: S instead of R
 platza=f"A woman of fifty-five with a clear, level, rather low voice. She speaks exactly and finishes the end of every word, at an even, unhurried pace, polite, attentive to the thing in front of her. Not cold, not stern, not sad, no smile in it. An ordinary private conversation between two people standing on a sidewalk. {S}",
 platzb=f"A precise woman of fifty-six with a smooth, medium-low, steady alto voice, clean consonants, calm and matter-of-fact. She states what she sees and stops. Neither friendly nor unfriendly, simply correct, and she means it well. {S}",
 platzc=f"A woman of fifty-four with a quiet, clear, low-pitched, well-articulated voice, very even in pitch, short sentences, each one complete. Unhurried and considerate, like somebody measuring a shelf with care. No emotion is shown and none is hidden. {S}",
 platzd=f"A woman of fifty-five, level and plain-spoken, with a firm, clear, slightly dark voice, every syllable in its place, the same calm for a big thing as for a small one. Close by, talking to one person. Never an announcer, never an officer. {S}",
 platze=f"A dry, exact woman of fifty-six with a clear, rather low, unhurried voice. She says each thing once, completely, and then she's finished with it. Polite, not unkind, quietly certain. She has never hurried in her life. Speaking to one person beside her in a parked car. {S}",
 platzf=f"A small, upright woman of fifty-eight with a dry, slightly grainy, middle-low voice, spare with words, every ending clean, never raising it and never lowering it. Correct and considerate, faintly amused by nothing. In a quiet car at night. {S}",
 platzg=f"A woman of fifty-four with a cool, light-gray, narrow alto voice, dry as paper, slow and accurate, as if reading a number off a ruler and wanting it to be right. Not cold: she's paying attention. A quiet conversation with one person. {S}",
 platzh=f"A woman of sixty with a mature, firm, dry contralto, calm, plain and exact, leaving room after every sentence. Courteous. No smile in it and no reproach either. Close by, in a quiet room. {S}",
 platzi=f"A small, very upright woman in her fifties. A quiet, clear, exact, low voice, every word finished and none of them leaned on. She isn't in a hurry, she isn't unfriendly, and when she says please she means it. She only says how things are. Close by, to one person. {S}",
 platzj=f"A woman of fifty-five who looks at things carefully before she says what they are. A low, dry, thin-edged, quiet voice, level from the first word to the last, polite, with an honest interest in the answer when she asks something. Nothing is stressed. {S}",
 platzk=f"A calm, spare woman of fifty-seven with a dark, matte, dry alto voice, speaking softly but completely distinctly, a pause between one sentence and the next. Entirely serious and entirely courteous, as when asking somebody to hold a door for a moment. {S}",
 platzl=f"A precise, gentle-mannered woman of fifty-three with a slightly husky, low, steady voice, soft at the edges and exact in the middle, unhurried, without any performance in it. She would be surprised if somebody laughed. In a parked car, late. {S}",
 nursea=f"A nurse of thirty-four coming home from a night shift, tired to the bone and happy about something small, a light, soft, slightly hoarse voice, breathless with luck, to a stranger on the sidewalk. {R}",
 nurseb=f"A night nurse of forty-five, worn out and cheerful, a warm, round, somewhat high voice that cracks a little from tiredness, amazed at her good luck, talking to somebody on the street. {R}",
 nursec=f"A young nurse of twenty-seven at the end of a double shift, sleepy, open, friendly, a clear medium voice, half laughing because she can hardly believe it. {R}",
 clocka=f"A small, round man of sixty-six with a bright, slightly nasal, quick tenor voice, a clockmaker, indignant in a friendly way because somebody disturbs him at supper; he calls out of his kitchen window, clear and lively, never angry. {R}",
 clockb=f"A man of seventy who mends clocks, with a warm, reedy, crackly high baritone, exact and a little fussy, easily surprised and quickly pleased; he calls across a street from his window with a spoon in his hand. {R}",
 kida=f"A small child of five in pajamas, wide awake although it's long past bedtime, with a tiny, high, clear, breathy voice, speaking very softly so that no grown-up hears, full of wonder. {R}",
 kidb=f"A little boy of six with a high, soft, husky voice, who should be in bed, half whispering from a doorway, excited and trying hard to be quiet. {R}",
 bakera=f"A stout baker of fifty in a white apron, a man with a broad, warm, floury, hoarse baritone, calling across his crowded store over people's heads, strict about his floor and good-natured about everything else. {R}",
 bakerb=f"A thin, quick baker of sixty-two, a man with a high, dry, slightly cracked voice, up since three in the morning, calling out from behind his counter, fussy, busy, not unkind. {R}",
 linea=f"A patient man of forty-eight standing in a line, with a mild, even, slightly nasal tenor voice, friendly and entirely in the right, telling somebody how things are done, without any anger. {R}",
 lineb=f"A gentle, large man of fifty-five waiting for his rolls, with a soft, slow, dark, velvety low voice, polite, a little sorry to have to mention it, and not giving way. {R}",
 clerka=f"A young office clerk of twenty-four, a man with a light, thin, tired tenor voice, on the telephone at a desk, hungry, hopeful, polite, hardly any energy left. {R}",
 clerkb=f"A young woman of twenty-three at a city office on the telephone, a flat, light, sleepy, slightly nasal voice, bored and hungry, dragging her words a little. {R}",
 grana=f"A big-hearted grandmother of seventy on the telephone in her kitchen, a loud, warm, full, chesty, rough old voice, laughing at her own mistake, talking fast to a stranger as if to family. {R}",
 granb=f"A loud, warm woman of sixty-eight on the telephone, a deep, husky, generous voice, pots in front of her, half laughing and half desperate. {R}",
 kaminera=f"The superintendent of an apartment house, a man of sixty with a dry, hoarse, slow, middle-low voice, sandpaper in it. Few words, long used to the job, never surprised, says everything as if it were written on a door. {R}",
 kaminerb=f"A man of sixty with a rough, husky, tired baritone, dry as dust, unhurried, sitting behind a desk in a lobby with his keys. He doesn't explain. Not unfriendly. {R}",
 kaminerc=f"A lean man of fifty-nine with a raspy, nasal, flat voice in the middle of a man's range, slow and deadpan, dropping the ends of his sentences. {R}",
 adlera=f"A tiny woman of seventy-four with a small, sharp, bright, slightly nasal voice, quick and pointed, thoroughly enjoying herself, talking to a stranger in an elevator. {R}",
 adlerb=f"A small, wiry woman of seventy-two with a thin, crisp, high, biting voice, every word a little needle, delighted with what she's found out. Not frail, not cozy. {R}",
 adlerc=f"A neat little woman of seventy-three with a narrow, clear, pinched voice, precise and nosy, amused, talking half to herself and meaning to be heard. {R}",
 pega=f"A tiny woman of seventy with a warm, light, quick voice, a little out of breath from the kitchen, always carrying something, kind to everybody and meaning every word. Bright, not deep, no old woman's tremble. {R}",
 pegb=f"A lively woman of sixty-nine with a sunny, soft, breathy, middle-range voice, hurrying in from the stove with a plate, friendly and direct, natural as a neighbor. {R}",
 pegc=f"A cheerful woman of seventy with a clear, gentle, slightly husky voice, fast, breathless, close by, looking after people while she's busy with something else. {R}",
 winstona=f"A tall gentleman of seventy-four with a deep, round, slow bass voice, courteous and unhurried, a small space after every thought, quietly pleased. {R}",
 winstonb=f"A dignified man of seventy-three with a very low, smooth, warm bass-baritone, speaking softly and politely, with all the time in the world. {R}",
 conniea=f"A big, merry woman of seventy with a loud, deep, brassy chest voice, a laugh always just under it, calling across a crowded room. Low and full, never shrill. {R}",
 connieb=f"A large, jolly woman of sixty-nine with a booming, rough, smoky contralto, thrilled about everything, talking over the noise of a party. A grown woman's low voice throughout. {R}",
 conniec=f"A hearty woman of seventy with a broad, open, throaty voice, very loud and very glad to see you, big earrings, big gestures, middle-low, not high. {R}",
 gusa=f"A grumpy man of seventy-three with a low growl of a voice, gravel in it, muttering, easily hurt, soft underneath. {R}",
 gusb=f"A stout man of seventy-two with a thick, gruff, rumbling bass voice, complaining quietly to the people beside him, offended by small things. A man's deep voice throughout. {R}",
 gusc=f"An old awning maker of seventy-four with a grating, low, creaky baritone, short of breath, grumbling into his cardigan, a bit wounded. {R}",
 feina=f"A secretary of forty-five leaning over her desk and whispering, a confidential, hurried, breathy half whisper with a little voice in it, telling more than she should and regretting it halfway. {R}",
 feinb=f"A woman of forty-five who speaks under her breath, very close, soft, airy and quick, as if somebody in the next room might be listening, a bit scandalized, a bit pleased. {R}",
 womana=f"A woman of forty with a clear, natural, medium voice, relaxed and direct, friendly, easy to listen to, nothing special about it, chatting on a sidewalk. {R}",
 womanb=f"A woman of forty-two with an open, slightly husky, lively, middle-range voice, good-humored, down to earth, speaking up a little because she's outdoors. {R}",
 womanc=f"A woman of thirty-eight with a warm, straightforward, medium-low voice, quick and dry, at ease, a working woman on her break. {R}",
 guya=f"A man of forty-two with a plain, friendly, medium-low baritone, easygoing, clear, slightly tired, an ordinary neighbor talking to another one. {R}",
 guyb=f"A man of forty with a natural, light baritone, dry and good-natured, unhurried, somebody who does his job and talks while he does it. {R}",
 guyc=f"A man of forty-five with a firm, warm, slightly rough baritone, patient and serious, out in the hall with something heavy under his arm. {R}",
 # (again, lower and older: "bright", "sunny" and "loud" came out at 300 to 430 Hz, as young as Lulu and Dina)
 adlerd=f"A small woman of seventy-six with a dry, narrow, reedy old voice, medium-low and nasal, with a fine edge on it, clipped and quick, quietly amused, speaking to one person right beside her. The grain of age in it, not a young voice, not high. {R}",
 adlere=f"An elderly lady of seventy-five with a thin, papery, slightly creaky alto voice, sharp-tongued and precise, enjoying every word, never raising it. An old woman's voice throughout, not high. {R}",
 adlerf=f"A sharp little widow of seventy-seven with a tight, dry, husky voice in the lower middle, snapping the ends of her words off, sly, in no doubt about anything. Clearly past seventy. {R}",
 pegd=f"An old woman of seventy-two with a warm, worn, medium-low, slightly breathy voice, quick and soft, a little short of breath, putting a plate in front of somebody. The grain of age in it, not a young voice, not high. {R}",
 pege=f"A tiny woman of seventy-one with a mellow, husky, lived-in alto voice, light on her feet and quick in her talk, kind without any fuss, catching her breath between two errands. Clearly past seventy. {R}",
 pegf=f"An elderly neighbor of seventy-three with a gentle, slightly raspy, middle-low voice, a soft lilt, hurried and affectionate, meaning exactly what she says, speaking close by. An old woman's voice throughout. {R}",
 connied=f"A stout woman of seventy-one with a deep, hoarse, smoky contralto, almost as low as a man's, good-humored and direct, chuckling in her chest, speaking comfortably to somebody beside her. {R}",
 conniee=f"A heavy, merry woman of seventy with a very low, gravelly, broad alto chest voice, forty years of cigarettes in it, relaxed, delighted, taking her time. Low throughout, never rising, never shrill. {R}",
 connief=f"An old lamp maker, a woman of seventy-two with a rich, rough, dark, throaty voice, big and easy, generous, half laughing, talking at normal loudness. A low old woman's voice. {R}",
 feinc=f"A tired secretary of forty-seven murmuring behind her hand, a low, breathy, toneless half whisper, dry and hurried, medium-low, not girlish, to one person across a desk. {R}",
 feind=f"A woman of forty-six with a low, husky, hushed voice, almost only breath, confiding, flat and quick, as if there were always somebody asleep in the next room. Not high, not young. {R}",
 feine=f"A secretary of forty-eight with a low, flat, dry alto voice, slow and unhurried, speaking down into her desk. She lets every sentence fall as if she were putting it away in a drawer. Tired, exact, a bit secretive, hardly any melody. A woman's voice, not old, not girlish. {R}",
 feinf=f"A woman of forty-six with a narrow, dry, slightly nasal, medium-low voice, speaking quietly and slowly out of the corner of her mouth to one person, with a small stop between sentences, as if somebody might come in. Matter-of-fact, no warmth put on. {R}",
 feing=f"A woman of fifty with a very low, husky, almost hoarse contralto, speaking slowly and under her breath across a counter, dry, worn out, confiding. Barely moves her lips. {R}",
 feinh=f"A thin, papery, dry voice, a clerk of forty-seven who has talked all day and saves what's left of it. Low, level, slow, close, with quiet pauses, never a smile in it. A woman. {R}",
 getz=f"A baker of fifty in a panic beside his broken truck, a high, breathless, tearful tenor voice, starting a second sentence before the first one is done, desperate and very kind. {R}",
 accordion=f"A tired, kind musician of sixty-two squeezed into the back seat with his accordion, a soft, deep, slow, slightly hoarse voice, patient with everybody. {R}",
 cook=f"A large, hearty kitchen cook of fifty, a woman with a big, deep, hoarse voice, shouting the news back over her shoulder into a noisy kitchen, thrilled. {R}",
 aunt=f"The bride's aunt, sixty, a woman who runs everything at the wedding, a commanding, rich, dark alto voice, quick orders, no doubt in it, warm underneath. {R}",
 knee=f"A woman of sixty-seven at a wedding table, comfortable and a little sly, a slow, dry, breathy, medium-low voice, saying no because of her knee and already smiling. {R}",
 bride=f"A bride of twenty at her own wedding, out of breath from dancing, very young and very happy, a light, clear, laughing voice, everything at once. {R}",
 cousin=f"A polite young woman of twenty-three, a little embarrassed, with a soft, quiet, middle-range voice, on her way out and wanting nobody to mind. {R}",
 bubbex=f"An old woman of eighty-three with a low, soft, round voice, leaning out of her window and calling out loudly and urgently to a child who is about to drop a hot dish. Fast, loud, worried and bossy. {R}")
TXT=dict(
 ima=["I'm just resting.","I was resting. What time is it? Did you eat?","Sit, sit. Give me the coat, it's soaking.","All right. Sit. It's barley.","You're letting it get cold."],
 fraidy=["Go inside, you'll get soaked.","Nothing! The weather.","I'm not home! I'm in the bath! I can't come, I'm in the bath!","Oh, she sounds the same."],
 leibish=["Look at you! You look so well! Doesn't she look well?","One minute. I'll just get my… one minute.","I'm walking the dog.","Thank you. You look well too."],
 zaidy=["Who is it?","I'm not sleeping.","It was a blue car.","Tell her I said good night.","What time is it?"],
 bathrobe=["I thought I heard a cat.","It's nothing. I was just looking.","I came down for the garbage. That's all.","Good night. Good night."],
 lulu=["Whoo! Did you see that?","What boats? It's a highway!","I said five minutes, and there was this cake, and… I forgot."],
 dina=["It goes around. Look. It's a bagel. It's a BAGEL, Lulu.","But who puts them? I don't think it's the city.","Can I have your earrings? Not now. When I'm big."],
 bubbe=["Did I tell you about Mrs. Ganz? At my wedding? I'm standing there in the dress. She comes over with her plate. She says, \"The chicken's dry.\" To me! In the dress! …It was dry. Are you by the car?","That's all it was. I wanted him to come back and sit down."],
 mirel=["Brake before the curve. Not in it.","I made it, and then I went for my coat.","Then a while."])
TXT['mirely']=["Push!","Push! Push!","Push it!","Puuush!"]
# (what they say here is what they'll be copied from: about ten seconds each, in the mood of their lines)
for _w in('getzc','getzd'): TXT[_w]=["I had the door fixed. It opens now, and I have a wedding.","I have four hundred people sitting there, and I'm standing here.","How long is it from here. You have a car, yes?"]
TXT['manb']=["I'm holding it for my brother-in-law. He's in Queens.","Sunday.","He's a very careful driver. It takes him a while.","I have nowhere to be."]
for _w in('bunima','bunimb','bunimc'): TXT[_w]=["Sit, sit. That one wobbles.","I had a hat store. Across the street, there. Well, now it's a bank.","Nobody ever asks me which one.","I asked her to go for a walk. She said, maybe. Ask me Thursday."]
for _w in('mendela','mendelb'): TXT[_w]=["It's a blue car. I washed it.","Sit in the front, there's room.","Back in five minutes.","I know the road. I drive it every day."]
for _w in('bagelmana','bagelmanb','bagelmanc'): TXT[_w]=["Excuse me. Is this the right platform?","Thank you. That's very kind of you.","I'm in no hurry. I brought an umbrella.","It's a nice evening. A little wet."]
for _w in('radioa','radiob'): TXT[_w]=["That's the traffic. It's all standing still.","It's raining on the Parkway, as you can see.","If you don't have to go anywhere, stay where you are.","I'm here till six. Bring a sweater."]
TXT['mirelz']=["Push!","Then LEFT!","Push it around!","Push!","Then left!"]
TXT.update(
 booth=["Eight dollars.","It's eight dollars, miss.","I don't make the prices. I sit here.","It's a parking lot, lady."],
 malka=["That's a hydrant, sweetheart.","Since always. You have to move it.","I'm writing it slowly. Take your time.","He's around the corner with the truck."],
 bubby=["Sit, sit. I'm here anyway.","That one's mine. With the foot.","He comes every day. He knows me.","Everybody got thin. Look at them."],
 man=["I'm holding it for my brother-in-law. He's in Queens.","Sunday.","He's a very careful driver. It takes him a while.","You're going? I'm taking it!"],
 driveway=["That's my driveway!","You can't stop there! I have to get out!","Did you see the sign? It's a big sign!"],
 sheets=["Not through the sheets!","Fine. Through the sheets.","I just washed those! All of them!","Go, go, watch the pillowcases!"],
 getz=["The door! It opens! I fixed it, and it opens!","I have a wedding. I have four hundred people sitting there.","How long is it from here? You have a car? Come, come!"],
 accordion=["Slow, slow, slow.","I have to go in. They're paying me inside.","It's all right. I have it on my knees.","Take the corner like it's asleep."],
 cook=["She's here! She said five minutes!","Fine, it's six! She's here!","Put the plates out! All of them! Come on!"],
 aunt=["Nobody's dancing! You, with the cake. Do something.","Are you the bride's side or the groom's?","It's too hot in here. Everybody out, go around the block!"],
 knee=["Me? I have a knee.","All right. One.","I'm watching the coats. Somebody has to watch the coats.","Oh, that's a nice one."],
 bride=["Come! Come, come, come!","Five minutes! We'll come right back for you!","I can't feel my feet! Did you eat something?"],
 cousin=["I'm just going to see where my mother is.","It was so nice to meet you. Really.","She was right here a second ago."])
# season 2: the trial sentences of the page first, then what they'll really have to say
for _w,_t in dict(
 platz=["You move the couch a lot.","Stand here, please. Look like a car.","No.","It is two fifty-eight. Shoes.","I was double-parked.","It's straight. I wouldn't have guessed."],
 kaminer=["It's bulk night.","It's on the key.","You got the paper. It's real. One coin.","I'm not staying. I'll sit here.","It's from 1931. Everybody had a piano."],
 adler=["What floor? I'm not nosy. I'm on the board.","That's right over me. I'm a light sleeper.","That's not you.","I can't see anybody from here."],
 peg=["You haven't eaten, love.","We've tried.","Nobody eats at their own party. Sit. Make yourself at home.","On a spoon, love. You were dry. Do you like it there?","Take her a piece."],
 winston=["It pulls apart, you know.","You have a very fine eye.","He never gets any sun there.","She was always looking up. We thought, somebody should ask her in."],
 connie=["We saw you from the terrace. On the van!","You found yours! Isn't it good? I did the lamp.","It isn't late. That's the trouble.","You like the boiler!"],
 gus=["Who put the boiler next to me?","Whose pot is that?","Take mine. I ate yesterday.","It needs dusting. Thursdays. Leave the cars on.","It never did that."],
 fein=["Don't be late. Don't be early. I didn't say anything.","After my lunch. I haven't finished a lunch since Tuesday.","The Commissioner? Everybody wants the Commissioner.","It stopped. It never stopped."],
 woman=["I'm eating. You do it.","That's my sandwich.","There's a breeze up here.","Every evening there's a spot. I'm so lucky.","Be nice to it. It was my mother's."],
 guy=["The couch didn't fit. I'm bringing it up in parts. This is a leg.","I started in April.","Congratulations.","It's signed, lady.","I'll go there. There's room for the leg."]).items(): TXT[_w]=_t
for _w in('platze','platzf','platzg','platzh'): TXT[_w]=["You move the couch a lot.","Slower here, please. There's a hydrant.","The circle was not necessary.","It is egg. On Tuesday it was also egg."]      # (what she's copied from later; the trial is on other lines)
for _w in('platzi','platzj','platzk','platzl'): TXT[_w]=["What is it for?","Stand here, please. Look like a car.","I was double-parked.","You have four minutes. Please don't lean on that.","It doesn't say.","You drive. I look."]
for _w in('nursea','nurseb','nursec'): TXT[_w]=["Every evening there's a spot! I'm so lucky!","I just got off. Twelve hours. I can't feel my feet.","Every evening! Right in front of my house!"]
for _w in('clocka','clockb'): TXT[_w]=["Just a minute, I'm having my supper!","The soup is getting cold.","It's ten to five. No, it isn't. It's ten past.","Who's moving my house?","That's better. Now I can see what I'm eating."]
for _w in('kida','kidb'): TXT[_w]=["Did you see that?","It walked. It really walked.","Again.","I'm not tired.","Do it again. Please."]
for _w in('bakera','bakerb'): TXT[_w]=["Who's next? Who has the number?","No wet feet in the store!","The rye is finished. There's one seeded left.","Shoes off! Off! I just washed that floor!","It's fresh. It's always fresh. It's a bakery."]
for _w in('linea','lineb'): TXT[_w]=["Excuse me, I think I was here first.","No, no, take your time. We're all waiting.","It's moving. It moved a minute ago.","The end of the line is over there, by the hydrant.","It's very good bread. That's why there's a line."]
for _w in('clerka','clerkb'): TXT[_w]=["This is Permits. Did anybody order lunch?","No, nobody told me. I'm by myself up here.","Is there any lunch left? Anything. I'm not picky."]
for _w in('grana','granb'): TXT[_w]=["I made lasagna for forty. It was Thursday they're coming.","Darling, you should see my kitchen. I can't close the door.","Come and eat! Bring somebody! Bring everybody!"]
TXT['mirelx']=["Push!","Puuush!","Push it around!","Push it arouuund!"]; TXT['bubbex']=["Catch! Slower! Slower, it's hot!","Catch! Catch! Slower, it's hot!","Lulu! Catch! Slower! It's, it's hot!"]
TXT['lulue']=TXT['luluf']=["No. Yes. What time is it?","I'm driving, Dina, I can't look.","The coins? Nobody. They're just there.","I don't know. She has a lot of stuff in there.","I said five minutes, and there was this cake, and… I forgot."]      # a take that starts with "Whoo!" is a child's all the way through: 420 to 560 Hz
def text(w): return ' ... '.join(TXT.get(w) or TXT[w[:-1]]).replace('Ganz','Gahnz').replace('BAGEL','bagel')
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(int(os.environ.get('THREADS','2'))); os.makedirs('takes/five',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16); m.model.speech_tokenizer.model.to(torch.float32)
    for s in map(int,sys.argv[1].split(',')):
        for w in sys.argv[2:] or WHO:
            f=f'takes/five/{w}_{s}.wav'
            if os.path.exists(f): continue
            t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=text(w),language='English',instruct=WHO[w],max_new_tokens=280); sf.write(f,x[0],sr); print(w,s,round(len(x[0])/sr,1),'s in',round(time.time()-t),flush=True)

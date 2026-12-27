// The kitchen's voices: which line lies where (seconds in the scene's file), what is really said, how loud it is (50 a second, 0-9a-z = 0…1; look/voice.js takes it). A line is found by who says it and its exact words: change a word in script.js and it has no voice any more, only its text.
export default {
 empty: { file: "empty.mp3", secs: 58.66, lines: [
  {"who": "ima", "t": "No, white. WHITE. What do you mean, which white?", "said": "No, white. WHITE. What do you mean, which white?", "a": 0.1, "b": 3.27, "curve": "000000000083000lyutqmhgc8300000000000000000000000000000000000000000007kdd630000077552000000000000000000000000003rzwezzwzyzzzzzxrokhdcc407c70009d96520000000000"},
  {"who": "ima", "t": "The painters come at eight. Don't stand there with arms. Take something down.", "said": "The painters come at eight. Don't stand there with arms. Take something down.", "a": 3.52, "b": 7.86, "curve": "00000000000f000349vzzzzzztspmdcc700944wxzzurnhekkihea00000000000000000000000007zzzzuol91aadgff304eiopnqnolkkiihgggfgg60007ddffeccb975200000255420000000000000000000000000835xoc11cceb5wmmg0003qrrolbeea975544100000000000"},
  {"who": "dina", "t": "That was my SONG.", "said": "That was my SONG.", "a": 8.11, "b": 9.37, "curve": "0000000000jsismvzllzzzsrsqgccb9rzvssssnmhd743000000000000000000"},
  {"who": "abba", "t": "That was the weather.", "said": "That was the weather.", "a": 9.62, "b": 12.22, "curve": "00000000000001112212111212121111101111311000000000000000000000000000000000000000004zzzzod04xzvha54szzlfluxvzspk6212431000000000000"},
  {"who": "dina", "t": "That's me, that's you, that's Ima.", "said": "That's me. That's you. That's Ima.", "a": 12.47, "b": 15.84, "curve": "0000000000bfa009e930zzzzwxvum99210000000000000000000000000000000000000000aa15hb920002kzzzzwpjc9400000000000000000000000000000000302b85009rzzzzwrqf9300000000000000000000"},
  {"who": "her", "t": "Why am I so small?", "said": "Why am I so small?", "a": 16.09, "b": 17.35, "curve": "0000000000uzzyxwuzzzwtsrlaacb89gigd88aa9604jjhgfea8400000000000"},
  {"who": "dina", "t": "You're far away.", "said": "You're far away.", "a": 17.6, "b": 18.71, "curve": "000000000049h356552izzzwvywvrqnmkee85300000000000000000"},
  {"who": "ima", "t": "Careful, it's from my wedding.", "said": "Careful, it's from my wedding.", "a": 18.96, "b": 20.92, "curve": "0000000000d56szzurk643311efda500000000000000000000000025fg5422tzzzzwtmpookfjklih37122341000000000"},
  {"who": "abba", "t": "It never worked.", "said": "It never worked.", "a": 21.17, "b": 22.2, "curve": "00000000009pxpzj7gmzyqlkwuwzuob50001100120000000000"},
  {"who": "ima", "t": "So? Did I ask it to?", "said": "So? Did I ask it to?", "a": 22.45, "b": 24.19, "curve": "00000000001310gmri20000000000000000000000014v8zzzzyuuwvsoeb4015b5000883tzyqc2000000000"},
  {"who": "abba", "t": "Who gave us that bird?", "said": "Who gave us that bird?", "a": 24.44, "b": 25.57, "curve": "00000000001vc59szzzm82386de621on7100007kejb6310000100000"},
  {"who": "ima", "t": "Nobody knows. We're afraid to throw it out.", "said": "Nobody knows. We're afraid to throw it out.", "a": 25.82, "b": 27.7, "curve": "0000000000cwzzvqnzzytayyxvxyzyyvuspkf835h8njle4222221wrpjoc20437122210dcheig689866510000000000"},
  {"who": "bubbe", "t": "No.", "said": "No.", "a": 27.95, "b": 28.6, "curve": "00000000007zzzwrmf94000000000000"},
  {"who": "her", "t": "It's a heel. It's from Tuesday.", "said": "It's a heel. It's from Tuesday.", "a": 28.85, "b": 31.23, "curve": "00000000005d0cnjczui876542izzzwtmi793000000000000000000000000210aj84320hvzxwf100aea742izzzywsmhdcb101afhf98400000000000"},
  {"who": "bubbe", "t": "So it's a heel from Tuesday. Give.", "said": "So it's a heel from Tuesday. Give.", "a": 31.48, "b": 34.79, "curve": "00000000001367947zzzytmmj900123333333322110000000000000002r20ch9zzl8676524zzzztkedb941000000000000000000000000000000010dxvf0003ea56iif8570060000005336000010000000000"},
  {"who": "ima", "t": "It made a NOISE?", "said": "It made a NOISE?", "a": 35.04, "b": 36.07, "curve": "000000000109g7zywnbmustoc00uzzsupl70013520000000000"},
  {"who": "abba", "t": "Twenty-two years.", "said": "Twenty-two years.", "a": 36.32, "b": 37.44, "curve": "0000000000ca6dzzzuxm306icixmkcbb8gb96420013432000000000"},
  {"who": "her", "t": "What did you forget?", "said": "What did you forget?", "a": 37.69, "b": 38.77, "curve": "0000000000dzzawzyjbcdjytl944320hg9343kodcd910000000000"},
  {"who": "ima", "t": "Nothing. I always look.", "said": "Nothing. I always look.", "a": 39.02, "b": 40.23, "curve": "0000000000adzzp432xzzvsrsponllgedec76634aae70000140000000000"},
  {"who": "bubbe", "t": "Who's that, with the dog?", "said": "Who's that, with the dog?", "a": 40.48, "b": 41.54, "curve": "0000000000dzzujibzrg91000172000a70jlmce60040000000000"},
  {"who": "ima", "t": "That's Mr. Russo, Ma. He's been there thirty years.", "said": "That's Mr. Russo, Ma. He's been there thirty years.", "a": 41.79, "b": 45.08, "curve": "00000000004owtg4ef30zzzvmhd00bhzqleclqxyyrb9ccb40g8c2410000000000000000000000000kzzzwtsrleaevylda100uxwzzywssrqpqkc3222221lvsrqqfnsplkmoqtvwtqojg9670168630000000000"},
  {"who": "bubbe", "t": "He'd open.", "said": "He'd open.", "a": 45.33, "b": 46.96, "curve": "0000000000000000010000000000000000000000000000000000zzzozzvmf20000oqnfb0000000000"},
  {"who": "ima", "t": "She does this. She does the whole block.", "said": "She does this. She does the whole block.", "a": 47.21, "b": 49.76, "curve": "000000000027848meazzytkfa40emmf7759a76420000000000000000000000000049a4omeozzxmg712zuf77664wzzzupcb84004cefh93200000040000000000"},
  {"who": "bubbe", "t": "Pinsky, no. Pinsky would look through the curtain. The one with the dog would open.", "said": "Pinsky, no. Pinsky would look through the curtain. The one with the dog would open.", "a": 50.01, "b": 53.89, "curve": "00000000000001110000000047jzzzzxfhi70289ztszzvspc00043jzzzsdf800125vre6fqi336pzi4000052rf4gk20385lgcd0001ga20000000000000000000000001000ehilrrqlbg0005b950ameba8830007d937iidb100028ie420000000000"},
  {"who": "abba", "t": "Why do you wear outdoor shoes in the house?", "said": "Why do you wear outdoor shoes in the house?", "a": 54.14, "b": 56.46, "curve": "000000000000001101000000000000007yzzzoszzzksqztqqgaaaab860000gei9b86cgjphadgf854662aowk77675344422015664210000000000"},
  {"who": "ima", "t": "You never know.", "said": "You never know.", "a": 56.71, "b": 58.41, "curve": "0000000000gxzzzba7xzzrb31000000000000000000000000000000011021210111110000000000000000"}
 ] },
 shade: { file: "shade.mp3", secs: 28.23, lines: [
  {"who": "bubbe", "t": "Lululeh, eat something first. You're taking down a house on an empty stomach.", "said": "Lululeh, eat something first. You're taking down a house on an empty stomach.", "a": 0.1, "b": 3.37, "curve": "0000000000ftzzzzxutzzzyqpzzxm5859gnni7009cb6vilmgk221jij60121dnf83743328700460bdc2002ahgid388aa8889c412111144530342026aa71000027e8500211523689940344464000000000000"},
  {"who": "ima", "t": "The shade too. Mind the cord, it's older than me.", "said": "The shade too. Mind the cord, it's older than me.", "a": 3.62, "b": 6.93, "curve": "00000000008xpnnklexzyyxvttk610bc51yzxsmh8000000000000000000000000007yzzzzzsqrrpssqj9002974ampnlhfb31000000000000000000000000d72ch6bzzwurni5ih1009ifeig9e9500000000000"},
  {"who": "her", "t": "What is this?", "said": "What is this?", "a": 7.18, "b": 8.15, "curve": "00000000001yzizzypfd9433irome4247775320000000000"},
  {"who": "ima", "t": "That's the thing from the shade.", "said": "That's the thing from the shade.", "a": 8.4, "b": 9.66, "curve": "00000000008qmjhc962e5334uzzzzj34419wuskd7bed84gba76630000000000"},
  {"who": "her", "t": "What thing?", "said": "What thing?", "a": 9.91, "b": 10.84, "curve": "0000000000ezzzf10011122hyxyxtsoleb710000000000"},
  {"who": "ima", "t": "The THING. You pull it.", "said": "The THING. You pull it.", "a": 11.09, "b": 12.47, "curve": "0000000000dyw6cszzzzvsli80000000000000000000000000005l6b8400000000000"},
  {"who": "bubbe", "t": "It came with the window.", "said": "It came with the window.", "a": 12.72, "b": 13.73, "curve": "000000005071000n84xzzqja70000000cmkzzyrc1110000000"},
  {"who": "ima", "t": "Ma. It was on YOUR shade.", "said": "Ma. It was on YOUR shade.", "a": 13.98, "b": 16.75, "curve": "000000000000000001111111111111111011000000000000000000czzzzxwxuwsld83100000000000000000000000000gnhizvikzzzzwvrnmibbgdee8slmib770000000000"},
  {"who": "bubbe", "t": "So it came with that window.", "said": "So it came with that window.", "a": 17.0, "b": 18.4, "curve": "0000001235d97aa9a73220000001zo610jv9zzzqrne6000bqo620anxyhfa4000000000"},
  {"who": "ima", "t": "You took a stone from a landlord?", "said": "You took a stone from a landlord?", "a": 18.65, "b": 20.31, "curve": "0000000000bzk0lnzh0famhkh300cczwwxyzzvtoc662iuosnppqqqqoonnmpnmkmfgad60020000000000"},
  {"who": "bubbe", "t": "He owed me.", "said": "He owed me.", "a": 20.56, "b": 22.03, "curve": "00000000000000101112112111101000000000000000000kyzzzzwd004ina400000000000"},
  {"who": "bubbe", "t": "It's nothing. Put it somewhere.", "said": "It's nothing. Put it somewhere.", "a": 22.28, "b": 23.58, "curve": "00000000003zzwxn1xzp8300000004883z0510009j61000000110000000000000"},
  {"who": "ima", "t": "Lights, Lulu.", "said": "Lights, Lulu.", "a": 23.83, "b": 25.61, "curve": "0000000000000000000000000000czztg7003c8100000000000000000000000000szzzykbqo52000000000000"},
  {"who": "bubbe", "t": "Now everybody can see in.", "said": "Now everybody can see in.", "a": 25.86, "b": 27.98, "curve": "00000000000000101111001000000000000000000000000000hszyzzzzyzzyigprm86pud6hg003jjk979973fmkd863000000000000"}
 ] },
 alone: { file: "alone.mp3", secs: 4.0, lines: [
  {"who": "her", "t": "You're broken.", "said": "You're broken.", "a": 0.1, "b": 1.05, "curve": "00000000008zqkh503wzzytpmd000060000000000000000"},
  {"who": "child", "t": "Mama. It's my turn.", "said": "Mama. It's my turn.", "a": 1.3, "b": 3.75, "curve": "00000000000000000000000000000000000000000000000000000000000qzzzzzxspkfb35dc0lzzqrrsuvc000ae624wwwwxutph8000000000000000000"}
 ] }
};

// The kitchen's voices: which line lies where (seconds in the scene's file), what is really said, how loud it is (50 a second, 0-9a-z = 0…1; look/voice.js takes it). A line is found by who says it and its exact words: change a word in script.js and it has no voice any more, only its text.
export default {
 empty: { file: "empty.m4a", secs: 56.11, lines: [
  {"who": "ima", "t": "No, white. WHITE. What do you mean, which white?", "said": "No, white. WHITE. What do you mean, which white?", "a": 0.1, "b": 3.15, "curve": "0000000083000lyutqmhfc8300000000000000000000000000000000000000000007kdd6300000775520000000000000000000000003rzwezzwzyzzzzzxrokhdcc407c70009d965200000000"},
  {"who": "ima", "t": "The painters come at eight. Don't stand there with arms. Take something down.", "said": "The painters come at eight. Don't stand there with arms. Take something down.", "a": 3.4, "b": 7.58, "curve": "000000000f000348vzzzzzzsspldcc700944wwzztqmhdkjihea000000000000000000000007zzzyunl919acgff304eioonqmolkjiihggffff60007ddefecca9752000002554200000000000000000000000835woc11bbea5wmmg0002qrqokbeea9645441000000000"},
  {"who": "dina", "t": "That was my SONG.", "said": "That was my SONG.", "a": 7.83, "b": 9.01, "curve": "00000000jsirmvzllzzzsrsqgcca9rzvssssnmhd7430000000000000000"},
  {"who": "abba", "t": "That was the weather.", "said": "That was the weather.", "a": 9.26, "b": 11.78, "curve": "000000000001112212111212121111101111311000000000000000000000000000000000000000004zzzzod04xzvha54szzlfluxvzspk62124310000000000"},
  {"who": "dina", "t": "That's me, that's you, that's Ima being late.", "said": "That's me. That's you. That's Ima.", "a": 12.03, "b": 15.24, "curve": "00000000bfa009e930zzzywxvum992100000000000000000000000000000000000000aa15hb920002kzzzzwojc94000000000000000000000000000000302b85009rzzzzwrqf93000000000000000000"},
  {"who": "her", "t": "Why am I so small?", "said": "Why am I so small?", "a": 15.49, "b": 16.68, "curve": "00000000azzxyvwvzzxutrpg8cbb3ehieb79ba830ejihffb87200000000"},
  {"who": "dina", "t": "You're far away.", "said": "You're far away.", "a": 16.93, "b": 17.96, "curve": "0000000049h346542izzzwvywurqnmked853000000000000000"},
  {"who": "ima", "t": "Careful, it's from my wedding.", "said": "Careful, it's from my wedding.", "a": 18.21, "b": 20.05, "curve": "00000000d56szzurk643311dfda5000000000000000000000024fg5422tzzzzwtmponkfjklih3712234100000000"},
  {"who": "abba", "t": "It never worked.", "said": "It never worked.", "a": 20.3, "b": 21.25, "curve": "000000009pxpzj7glzyqkkwuwzuob500011001200000000"},
  {"who": "ima", "t": "So? Did I ask it to?", "said": "So? Did I ask it to?", "a": 21.5, "b": 23.12, "curve": "000000001310gmri200000000000000000000014v8zzzzyuuvvsoeb4015b5000883tzxpc200000000"},
  {"who": "abba", "t": "Who gave us that bird?", "said": "Who gave us that bird?", "a": 23.37, "b": 24.42, "curve": "000000001sb48pzzzk71385bc521lk6100006icha53100001000"},
  {"who": "ima", "t": "Nobody knows. We're afraid to throw it out.", "said": "Nobody knows. We're afraid to throw it out.", "a": 24.67, "b": 26.47, "curve": "00000000cvzzvqnzzytayywuxxzyyvuspkf835h8nile4222221wrojoc20437112210ccheig6898665100000000"},
  {"who": "bubbe", "t": "No.", "said": "No.", "a": 26.72, "b": 27.29, "curve": "000000007zzzwrmf940000000000"},
  {"who": "her", "t": "It's a heel. It's from Tuesday.", "said": "It's a heel. It's from Tuesday.", "a": 27.54, "b": 29.8, "curve": "000000005d0cmiczui876542izzzwtli7930000000000000000000000210aj84320hvzxvf1009ea742izzzywsmgdcb101afgf984000000000"},
  {"who": "bubbe", "t": "So it's a heel from Tuesday. Give.", "said": "So it's a heel from Tuesday. Give.", "a": 30.05, "b": 33.24, "curve": "000000001367946zzzxsmmj900123333333322110000000000000002q20ch9zzl8676424zzzzskedb9410000000000000000000000000000010dxve0003da46iif85700600000053360000000000000"},
  {"who": "ima", "t": "It made a NOISE?", "said": "It made a NOISE?", "a": 33.49, "b": 34.44, "curve": "0000000109g7zxwmbmtrtob00tzzsupl700135200000000"},
  {"who": "abba", "t": "Twenty-two years.", "said": "Twenty-two years.", "a": 34.69, "b": 35.73, "curve": "00000000ca6dzzzuxl306hbiwmkbbb8gb9641001343100000000"},
  {"who": "her", "t": "What did you forget?", "said": "What did you forget?", "a": 35.98, "b": 36.98, "curve": "00000000dzzawzxjbcdjytl944320hg9343kodcd9100000000"},
  {"who": "ima", "t": "Nothing. I always look.", "said": "Nothing. I always look.", "a": 37.23, "b": 38.36, "curve": "00000000adzzo432xzyusrspnnkkgdcdc6663499e700001400000000"},
  {"who": "bubbe", "t": "Who's that, with the dog?", "said": "Who's that, with the dog?", "a": 38.61, "b": 39.59, "curve": "00000000czzrigazpf81000162000970hjkbd500300000000"},
  {"who": "ima", "t": "That's Mr. Russo, Ma. He's been there thirty years.", "said": "That's Mr. Russo, Ma. He's been there thirty years.", "a": 39.84, "b": 43.01, "curve": "000000004owtg4ef30zzzumhd00bhzqldclqxyyrb9ccb40g8c23100000000000000000000000kzzzwtsrleaevylca100uxwzzyvssrqpqkb3222221lvsrqpfmspkkmoqtvvtqnjg96701686300000000"},
  {"who": "bubbe", "t": "He'd open.", "said": "He'd open.", "a": 43.26, "b": 44.81, "curve": "00000000000000010000000000000000000000000000000000zzynzzumf10000npneb00000000"},
  {"who": "ima", "t": "She does this. She does the whole block.", "said": "She does this. She does the whole block.", "a": 45.06, "b": 47.49, "curve": "0000000027848meazzytkfa40emmf7759a764200000000000000000000000049a4omeozzxmg712zuf77664wzzzupcb84004cefh932000000400000000"},
  {"who": "bubbe", "t": "Pinsky, no. Pinsky would look through the curtain. The one with the dog would open.", "said": "Pinsky, no. Pinsky would look through the curtain. The one with the dog would open.", "a": 47.74, "b": 51.5, "curve": "000000000001110000000047jzzzzxfhi70289zsszzvrpc00043jzzzsdf700125vqe6fqi336pzi4000052rf4gk20385kgcd0001ga200000000000000000000001000ehilrrplbg0005b950ameba8830007d937iidb100028ie420000000"},
  {"who": "abba", "t": "Why do you wear outdoor shoes in the house?", "said": "Why do you wear outdoor shoes in the house?", "a": 51.75, "b": 53.99, "curve": "0000000000001101000000000000007yzzzoszzzksqztqqgaaaab860000gei9b86cgjphadgf854662aowk766753444220156642100000000"},
  {"who": "ima", "t": "You never know.", "said": "You never know.", "a": 54.24, "b": 55.86, "curve": "00000000gxzzzaa7xzzqb310000000000000000000000000000000100211101110100000000000000"}
 ] },
 shade: { file: "shade.m4a", secs: 26.95, lines: [
  {"who": "bubbe", "t": "Lululeh, eat something first. You're taking down a house on an empty stomach.", "said": "Lululeh, eat something first. You're taking down a house on an empty stomach.", "a": 0.1, "b": 3.29, "curve": "00000000ftzzzzwutzzzxqpzzxm5859gnni7009cb6uilmgk221jij60121dnf83743328700460bdc2002ahgid378aa8889c412111144530342026aa71000027e85002115236899403434640000000000"},
  {"who": "ima", "t": "The shade too. Mind the cord, it's older than me.", "said": "The shade too. Mind the cord, it's older than me.", "a": 3.54, "b": 6.69, "curve": "000000008wpnmkkexzxxxvttj510ac51yzxsmh80000000000000000000000007yzzzzzrqqrprsqj8002974ampnkgfb310000000000000000000000c72ch6bzzwtrni5hh1009ifeig8e95000000000"},
  {"who": "her", "t": "What is this?", "said": "What is this?", "a": 6.94, "b": 7.83, "curve": "000000001xzizzxofd9432irole42477653200000000"},
  {"who": "ima", "t": "That's the thing from the shade.", "said": "That's the thing from the shade.", "a": 8.08, "b": 9.26, "curve": "000000008pljhb862e4334tzzzyi34319vtrkd6bdd84gb976620000000"},
  {"who": "her", "t": "What thing?", "said": "What thing?", "a": 9.51, "b": 10.36, "curve": "00000000dzzzf10011122hxxxxtsoleb7100000000"},
  {"who": "ima", "t": "The THING. You pull it.", "said": "The THING. You pull it.", "a": 10.61, "b": 11.87, "curve": "00000000cxv6crzzzzurki800000000000000000000000005l6b84000000000"},
  {"who": "bubbe", "t": "It came with the window.", "said": "It came with the window.", "a": 12.12, "b": 13.05, "curve": "0000005071000n84xzzqja70000000cmkzzyrc11100000"},
  {"who": "ima", "t": "Ma. It was on YOUR shade.", "said": "Ma. It was on YOUR shade.", "a": 13.3, "b": 15.95, "curve": "0000000000000001111111111111111011000000000000000000czzzzxwxuwsld831000000000000000000000000gnhizvikzzzzxvrnnibbgdee8slmib7700000000"},
  {"who": "bubbe", "t": "So it came with that window.", "said": "So it came with that window.", "a": 16.2, "b": 17.52, "curve": "00001225d97aa9a73220000001zo510ju8zzzpqmd6000bqn620amxxhfa40000000", "weak": true},
  {"who": "ima", "t": "You took a stone from a landlord?", "said": "You took a stone from a landlord?", "a": 17.77, "b": 19.35, "curve": "00000000bzk0lnzh0famhkh300cczwwxyzzvtoc662iuosnppqqqqoonnmpnmkmffad600200000000"},
  {"who": "bubbe", "t": "He owed me.", "said": "He owed me.", "a": 19.6, "b": 20.99, "curve": "000000000000101112112111101000000000000000000kyzzzzvd004hma4000000000", "weak": true},
  {"who": "bubbe", "t": "It's nothing. Put it somewhere.", "said": "It's nothing. Put it somewhere.", "a": 21.24, "b": 22.46, "curve": "000000003zzwwn1xzo7300000004783z0510009i610000001100000000000", "weak": true},
  {"who": "ima", "t": "Lights, Lulu.", "said": "Lights, Lulu.", "a": 22.71, "b": 24.41, "curve": "00000000000000000000000000czztg7003c8100000000000000000000000000szzzyjbqo520000000000", "weak": true},
  {"who": "bubbe", "t": "Now everybody can see in.", "said": "Now everybody can see in.", "a": 24.66, "b": 26.7, "curve": "000000000000101111001000000000000000000000000000hszyzzzzyzzyigprm86pud6hg003jjk979973fmkd8630000000000"}
 ] },
 alone: { file: "alone.m4a", secs: 3.8, lines: [
  {"who": "her", "t": "You're broken.", "said": "You're broken.", "a": 0.1, "b": 0.97, "curve": "000000008zqjh503wzzytpmd0000600000000000000"},
  {"who": "child", "t": "Mama. It's my turn.", "said": "Mama. It's my turn.", "a": 1.22, "b": 3.55, "curve": "0000000000000000000000000000000000000000000000000000000qzzzzzxspkfb35dc0lzzqrrsuvc000ae614wvwwxutph80000000000000000"}
 ] }
};

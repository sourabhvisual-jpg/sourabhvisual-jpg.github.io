/* The cut list of the showreel: [beats, project]. 90 beats a minute, 32 beats.
   You do not need to edit this file unless you make a new showreel. */
var SHOWREEL = {
  beats: 32, dur: 21.3333,
  wide: [[3,"everest"],[2,"moon"],[1,"moon"],[1,"moon"],[2,"titanic"],[1,"ishan"],[1,"auction"],[2,"psl"],[2,"octopus"],[1,"moon"],[1,"moon"],[2,"shivani"],[2,"flight"],[2,"moon"],[2,"titanic"],[2,"vox"],[1,"moon"],[2,"shivani"],[2,"moon"]],
  tall: [[3,"everest"],[2,"moon"],[2,"octopus"],[2,"shivani"],[2,"titanic"],[2,"anant"],[2,"shivani"],[2,"flight"],[2,"shivani"],[2,"vox"],[2,"shivani"],[2,"moon"],[2,"shivani"],[2,"shivani"],[3,"titanic"]],
  /* label, clip colour (orange motion graphics, white storytelling, grey documentaries), what opens */
  names: {
    moon: ["Why we went back to the Moon", "#8d93a3", "nasa"], vox: ["Vox-style animation", "#ff5a14", "#trainMotion"],
    everest: ["Mount Everest", "#ff5a14", "vox-everest"], titanic: ["The only voyage of the Titanic", "#ff5a14", "vox-titanic-wide"],
    octopus: ["An octopus has three hearts", "#ff5a14", "vox-octopus"], flight: ["The first flight", "#ff5a14", "vox-first-flight-wide"],
    shivani: ["Reels for Shivani Shukla", "#ffffff", "#story"], anant: ["Anant Tyagi on YouTube", "#ffffff", "#story"],
    ishan: ["Ishan Kishan’s Comeback", "#ffffff", "yt:BBSUaGsEv9g"], psl: ["IPL Stars Moving to PSL", "#ffffff", "yt:h6UDEd2xo5w"],
    auction: ["IPL 2027 Auction Winners", "#ffffff", "yt:sE8l3t6vwM0"]
  },
  peaks: [93,55,48,47,26,49,41,48,49,24,89,62,44,44,24,95,61,58,39,30,48,25,49,51,26,84,61,42,33,18,81,52,46,66,37,57,29,54,40,33,90,46,49,48,20,88,66,40,42,26,73,60,44,51,24,92,64,38,30,23,50,42,72,46,24,91,68,40,38,20,88,55,40,48,27,49,35,61,46,35,98,59,48,47,30,71,31,39,50,26,84,69,49,57,26,87,66,43,38,32,68,45,44,45,26,84,60,42,44,27,82,64,39,52,25,52,36,38,53,21,96,48,42,44,35,99,66,41,46,25,83,63,46,47,21,88,73,44,33,29,45,24,44,48,33,89,65,40,33,22,74,55,53,56,33,54,30,51,44,33,85,64,46,51,23,69,38,49,56,28,80,64,42,44,23,97,66,47,31,23,47,39,70,44,25,88,69,46,38,21,82,55,44,53,27,48,36,68,56,31,89,65,33,51,30,96,61,42,46,25,85,64,47,52,26,98,63,39,38,31,69,36,44,42,25,90,75,45,49,19,87,66,40,47,30,60,36,41,43,28,97,61,47,49,28,56,33,47,68,21,81,62,46,47,23,95,64,47,33,30,45,29,41,40,31,86,60,45,44,20,83,51,55,56,31,54,35,41,36,32,89,51,50,53,24,92,62,43,56,31,76,63,44,48,26,92,60,43,34,22,52,27,61,46,26,90,74,42,43,22,87,64,40,46,26,49,24,67,48,29]
};
/* The paper scene: image, x, y, depth, width, height, angle, opacity. From my own Everest clip, at 3.4 s. The first one is the sky. */
var PAPER = [["paper",0,0,-769,1393,2477,0,1],["disc",135,218,-509,1371,1371,0.0,1],["news1",-475,932,-629,662,897,-7.0,1],["news2",588,1106,-629,706,847,7.9,1],["cloud1",-573,500,-369,1060,484,0.1,1],["cloud2",797,351,-389,976,449,0.3,1],["cloud3",231,1135,-289,1295,578,-0.2,1],["cloud4",-492,1337,-169,1362,604,-0.0,1],["flag",69,379,81,262,350,2.9,1],["peak",0,-435,71,1637,1468,0.1,1],["cloud5",752,-446,111,852,399,-0.3,1],["line",298,-164,71,908,1097,0,1],["ridge-left",-195,-689,191,1326,1018,0.1,1],["ridge-right",190,-813,281,1378,751,-0.1,1],["mount",-264,704,341,381,167,-3.0,1],["everest",-75,602,341,828,240,-2.2,1],["metres",-1,-629,341,890,279,-2.0,1]];

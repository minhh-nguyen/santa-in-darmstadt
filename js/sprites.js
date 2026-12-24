export const PALETTE = {
  R: "#d62f3c", D: "#8f1d2c", W: "#f4f6ff", S: "#f2b98f", K: "#1a1420",
  B: "#8a5a32", b: "#5c3a22", Y: "#ffd34d", G: "#2f9e58", O: "#ff9a2e",
  C: "#b9c5ee", c: "#7f8cc4", M: "#6d7488", m: "#474d60"
};

// Reindeer, sleigh team and every hazard animal face left.
export const REINDEER_FRAMES = [
  [
    "..Y..Y............", "..YY.Y............", "...YY.............", "..BBBB............",
    ".BKBBB............", "RBBBBB............", "...BBBB.........W.", "....BBBBBBBBBBBBW.",
    "....BBBRRBBBBBBB..", ".....BBBRRBBBBBB..", "....BBBBBBBBBBBB..", "...bb.bb....bb.bb.",
    "..bb.bb......bb.bb", ".bb..b........b..b"
  ],
  [
    "..Y..Y............", "..YY.Y............", "...YY.............", "..BBBB............",
    ".BKBBB............", "RBBBBB............", "...BBBB.........W.", "....BBBBBBBBBBBBW.",
    "....BBBRRBBBBBBB..", ".....BBBRRBBBBBB..", "....BBBBBBBBBBBB..", ".....bbbb..bbbb...",
    "......bb....bb....", ".....bb....bb....."
  ]
];

export const SANTA_SLEIGH = [
  "..............WW..........", ".............WRRR.........", "............RRRRRR........",
  "...........WWWWWWW...GGG..", "...........SKSSKS...GGYGG.", "...........WWRWWW...GGYGG.",
  "..........WWWWWWW..bBYYYBb", ".........RRRWWWRRR.BBBYBBB", "..YY....SRRRRWRRRRbBBBYBBB",
  ".Y..Y..RRKKKYKKKRRbBBBYBBB", ".Y...DDDDDDDDDDDDDDDDDDDDD", "..Y..DRRRRRRRRRRRRRRRRRRRD",
  "...YYDRRRYRRRRRRRRRRRYRRD.", ".....DDRRRRRRRRRRRRRRRRDD.", "......DDDDDDDDDDDDDDDDDD..",
  ".......YY..........YY.....", ".Y....YY..........YY......", "..YYYYYYYYYYYYYYYYYYYYYYY."
];

export const ANIMAL_FRAMES = {
  owl: [
    [
      "..W.....W.....", "..WWWWWWW.....", ".WYKWWWYKW....", ".WWWOOWWWW....",
      "..WWOWWWWWW...", "..WWWWWWWWWWW.", "...WCWCWWWWWWW", "....WWWWWWW...",
      "....O...O....."
    ],
    [
      "..W.....W..WW.", "..WWWWWWW.WWW.", ".WYKWWWYKWWW..", ".WWWOOWWWWWW..",
      "..WWOWWWWWW...", "..WWWWWWWWW...", "...WCWCWWWWWW.", "....WWWWWWW...",
      "....O...O....."
    ]
  ],
  penguin: [
    [
      "....KKKK....", "...KKKKKK...", "..KWKWKKK...", "OOKWWWKKKK..",
      "..KWWWWKKK..", "..WWWWWWKKK.", "..WWWWWWKKKK", "..WWWWWWKK..",
      "...WWWWKK...", "..OOO.OOO..."
    ],
    [
      "....KKKK....", "...KKKKKK...", "..KWKWKKK...", "OOKWWWKKKKKK",
      "..KWWWWKKKK.", "..WWWWWWKK..", "..WWWWWWKK..", "..WWWWWWKK..",
      "...WWWWKK...", "...OO..OO..."
    ]
  ],
  geese: [
    [
      ".........MM...", "........MMM...", ".KK....MMM....", "OKKK..MMM.....",
      "...KKMMMMMMMW.", "....MMMMMMMWWW", ".....MMMMMM..."
    ],
    [
      "..............", "..............", ".KK...........", "OKKK..........",
      "...KKMMMMMMMW.", "....MMMMMMMWWW", ".....MMMMMM...", "......MMM.....",
      ".......MMM...."
    ]
  ],
  homeless: [
    [
      "...G.GGG......",
      "..GGGGGGGb....",
      ".bGGGGGGbbb...",
      "..SSSSSSbbbb..",
      "..SKSSKSbbb...",
      ".bRSbbbbbbb...",
      ".bbbbbbbbb....",
      "..bbbbbBmm....",
      "...bbBBOOBm...",
      ".SSBbBBOOBmm..",
      "SS.BBBBBBBBmm.",
      "...BBmmBBBBm..",
      "...BBmmBBGGBm.",
      "..BBBBBBBGGB..",
      "..Bm.BBBm.B...",
      "..mmm..mmm....",
      "..mOm....mm...",
      ".mm.......mOm.",
      ".KK.......KK..",
      "KSK......KKK.."
    ],
    [
      "...G.GGG......",
      "..GGGGGGGb....",
      ".bGGGGGGbbb...",
      "..SSSSSSbbbb..",
      "..SKSSKSbbb...",
      ".bRSbbbbbbb...",
      ".bbbbbbbbb....",
      "..bbbbbBmm....",
      "...bbBBOOBm...",
      ".SSBbBBOOBmm..",
      "SS.BBBBBBBBmm.",
      "...BBmmBBBBm..",
      "...BBmmBBGGBm.",
      "..BBBBBBBGGB..",
      "..B.mmmmmm....",
      "....mmmmm.....",
      "....mOmmm.....",
      "....mm.mm.....",
      "....KK.KK.....",
      "...SKKKKKK...."
    ]
  ],
  bear: [
    [
      "..WW...WW...........", ".WWWWWWWW...........", ".WKWWWKWW...........", "WWWWWWWWWWWWWWW.....",
      "KKCWWWWWWWWWWWWWW...", ".CCCWWWWWWWWWWWWWW..", "...WWWWWWWWWWWWWWWW.", "...RRRRRRWWWWWWWWWW.",
      "...WRRWWWWWWWWWWWWW.", "...WWWWWWWWWWWWWWWW.", "...WWWWCCCCCCWWWWW..", "...WWW.....WWWW.....",
      "..CCCC....CCCC......"
    ]
  ]
};

export const GIFT = [
  ".Y.Y.", "RRYRR", "RRYRR", "YYYYY", "RRYRR", "RRYRR"
];

export const SLEIGH_BELL = [
  "...RR....", "..R..R...", "...YY....", "..YYYY...", ".YYWYYY..",
  ".YWYYYY..", "YYYYYYYY.", "DDDDDDDD.", "...KK...."
];

// words.js — word lists and puzzle-pair picking for Word Ladder Tower.
// Words are stored as comma-separated lines so the file stays compact.
// WORDS4 holds common 4-letter words, WORDS5 common 5-letter words.
// Every puzzle pair is picked by BFS (see ladder.js), so only solvable
// pairs ever reach the player.
(function () {
  "use strict";
  var WORDS4 = [
    "aunt,away,back,bake,ball,band,bank,bare,bark,barn,base,bath,beam,bean",
    "bear,beat,been,beer,bell,belt,bend,best,bill,bind,bird,bite,blew,blow",
    "blue,boat,boil,bold,bolt,bond,bone,book,boom,boot,bore,born,boss,both",
    "bowl,buck,bulk,bull,bump,burn,bury,bush,busy,cafe,cage,cake,calm,came",
    "camp,cane,cant,cape,card,care,carp,cart,case,cash,cast,cave,cell,chap",
    "chat,chef,chew,chin,chip,chop,cite,city,clad,clam,clan,clap,claw,clay",
    "clip,club,clue,coal,coat,code,coil,coin,cold,cole,come,cone,cook,cool",
    "cope,copy,core,cork,corn,cost,cozy,crab,crew,crib,crop,crow,cube,curb",
    "cure,curl,cute,dame,damp,dare,dark,darn,dart,dash,data,date,dawn,days",
    "daze,dead,deaf,deal,dear,deck,deed,deem,deep,deer,desk,dial,dice,died",
    "diet,dime,dine,dirt,dish,dive,dock,does,dole,doll,dome,done,door,dope",
    "dose,dove,down,doze,drag,draw,drew,drip,drop,duck,duct,dude,duel,duet",
    "dull,duly,dumb,dump,dune,dunk,dupe,dust,duty,earl,earn,ears,ease,east",
    "easy,eats,else,face,fact,fade,fail,fair,fake,fall,fame,fans,fare,farm",
    "fast,fate,fats,fear,feat,feed,feel,feet,fell,felt,fend,fern,feud,figs",
    "file,fill,film,find,fine,fins,fire,firm,fish,fist,fits,five,flag,flak",
    "flan,flap,flat,flaw,flax,flay,flea,fled,flee,flew,flex,flip,flit,floe",
    "flop,flow,foam,foes,fogs,foil,fold,folk,fond,font,food,fool,foot,ford",
    "fore,fork,form,fort,foul,four,fowl,frag,frat,fray,free,fret,frog,from",
    "fuel,full,fume,fund,funk,furl,furs,fury,fuse,fuss,gain,gait,gale,gall",
    "game,gams,gaps,gate,gave,gawk,gaze,gear,geek,gems,gene,gent,germ,gift",
    "gild,gill,gilt,gins,gird,girl,give,glad,glam,glee,glen,glow,glue,gnat",
    "gnaw,goad,goal,goat,gods,gold,golf,gone,good,goof,goon,gore,gown,grab",
    "grad,gram,gran,gray,grid,grim,grin,grip,grit,grog,grub,gulf,gull,gulp",
    "gums,guns,gush,gust,guts,guys,hack,hail,hair,hale,half,hall,halt,hand",
    "hang,hank,hard,hare,hark,harm,harp,hash,hasp,hats,have,hawk,haze,hazy",
    "head,heal,heap,hear,heat,heed,heel,held,hell,helm,help,hemp,hens,herb",
    "herd,here,hero,hide,hill,hilt,hind,hint,hips,hire,hiss,hits,hive,hock",
    "hoes,hogs,hold,hole,hone,honk,hood,hoof,hook,hoop,hoot,hops,horn,hose",
    "host,hots,howl,hubs,hues,hull,hump,hunt,hurl,hurt,hush,huts,hype,ices",
    "idea,ides,inks,inns,ions,item,jabs,jack,jade,jail,jams,jars,jaws,jays",
    "jeep,jeer,jets,jibs,jigs,jilt,jive,jobs,jock,jogs,join,joke,jolt,jots",
    "joys,jugs,jump,june,junk,jury,just,jute,keel,keen,keep,kegs,kelp,kent",
    "kept,kern,kick,kids,kill,kilo,king,kips,kiss,kite,kith,kits,knee,knew",
    "knit,knob,knot,know,koan,labs,lads,lags,laid,lair,lake,lamb,lamp,land",
    "lane,laps,lard,lark,lash,lass,last,late,lath,lawn,laws,lays,laze,lazy",
    "lead,leaf,leak,lean,leap,leer,left,legs,lend,lens,lent,less,lest,lets",
    "lice,lick,lids,lied,lien,life,lift,like,lima,limb,lime,line,ling,link",
    "lint,lion,lips,list,live,load,loaf,loan,lock,loft,logs,lone,long,look",
    "loom,loop,lord,lore,lose,loss,lost,lots,loud,love,lows,luck,lugs,lull",
    "lump,lung,lure,lurk,lush,lust,lute,lyre,mace,made,mage,maid,mail,main",
    "make,male,mall,malt,mane,many,maps,mare,mark,marl,mars,mart,mask,mass",
    "mast,mate,math,mats,mayo,mays,mead,meal,mean,meat,meet,mega,meld,melt",
    "mend,menu,mess,meta,mete,mice,mids,mild,mile,milk,mill,mind,mine,mini",
    "mink,mint,mire,miss,mist,mite,mitt,mock,mode,mold,mole,molt,moms,monk",
    "mono,mood,moon,moor,moot,mops,more,morn,moss,most,moth,move,mows,much",
    "muds,mugs,mule,mull,mums,muse,mush,musk,must,mute,mutt,myth,nags,nail",
    "naps,nave,navy,neat,neck,need,neon,nerd,nest,nets,news,next,nice,nick",
    "nine,nips,nits,node,nods,none,noon,norm,nose,note,nows,nude,nuke,null",
    "numb,nuns,nuts,oaks,oars,oath,odds,odes,olds,ones,onus,ooze,opts,opus",
    "orbs,ores,orts,ouch,ours,oust,outs,pace,pack,pact,pads,page,paid,pail",
    "pain,pair,pale,pall,palm,pals,pane,pang,pans,pant,paps,park,part,pass",
    "past,pats,pave,paws,pays,peal,pear,peas,peat,peck,peek,peel,peer,pegs",
    "pens,peps,perk,pest,pets,phew,pick,pics,pier,pigs,pike,pile,pill,pine",
    "pink,pins,pint,pipe,pips,pits,pity,plan,plod,plop,plot,plow,ploy,plug",
    "plum,plus,pods,poem,poet,pole,poll,pond,pony,pooh,pool,poor,pope,pops",
    "pore,pork,port,pose,posh,post,pots,pour,pout,pray,prep,prey,prig,prim",
    "puck,pull,pulp,pump,punk,puns,punt,pups,pure,purr,push,puts,pyre,quad",
    "quay,quid,quip,quit,quiz,race,rack,rage,rags,raid,rail,rain,rake,rams",
    "rang,rank,rant,raps,rare,rate,rats,rave,rays,raze,read,real,ream,reap",
    "rear,reed,reel,rein,rent,reps,rest,ribs,rice,rich,ride,rife,rigs,rims",
    "ring,rink,riot,ripe,rips,rise,risk,rite,road,roam,roar,robe,rock,rods",
    "role,roll,roof,rook,room,root,rope,rose,rosy,rots,rows,rubs,ruby,rude",
    "rugs,ruin,rule,rump,rung,runs,runt,rush,rust,ruts,sack,safe,saga,sage",
    "sail,sake,sale,salt,same,sand,sane,sang,sank,saps,sash,sate,save,saws",
    "says,scan,scar,seal,seam,sear,seas,seat,sect,seed,seek,seem,seen,seep",
    "seer,sees,sell,send,sent,serf,sets,sewn,sham,shed,shin,ship,shoe,shop",
    "shot,show,shun,shut,sick,side,silk,sill,silo,silt,sing,sink,sire,site",
    "sits,size,skew,skid,skin,skip,slab,slag,slam,slap,slat,sled,slew,slid",
    "slim,slip,slit,slot,slow,slug,slum,slur,smug,smut,snag,snap,snip,snob",
    "snow,snug,soak,soap,soar,sobs,sock,soda,sofa,soft,soil,sold,sole,solo",
    "some,song,sons,soon,soot,sore,sort,soul,soup,sour,span,spar,spat,spay",
    "spin,spit,spot,spry,spun,spur,stab,stag,star,stay,stem,step,stew,stir",
    "stop,stow,stub,stud,stun,such,suck,suds,suit,sulk,sump,sung,sunk,sure",
    "surf,swab,swan,swat,sway,swim,swum,tabs,tack,tact,tags,tail,take,tale",
    "talk,tall,tame,tank,tape,taps,tarp,tart,task,teak,teal,team,tear,teat",
    "teem,teen,tell,tend,tens,tent,term,tern,test,text,than,that,thaw,them",
    "then,they,thin,this,thud,thug,thus,tick,tics,tide,tidy,tied,tier,ties",
    "tilt,tine,tint,tiny,tips,tire,tits,toad,toes,toga,togs,toil,told,toll",
    "tone,tong,tons,tool,tops,tore,torn,tort,toss,tote,tots,tour,town,toys",
    "tram,trap,tray,tree,trek,trim,trio,trip,trod,trot,troy,true,tsar,tube",
    "tubs,tuck,tugs,tuna,tune,turf,turk,turn,tusk,tuts,tutu,twig,twin,twit",
    "tyke,type,tyre,unit,vail,vain,vamp,vans,vary,vase,vast,vats,veal,veer",
    "veil,vein,vent,verb,very,vest,vets,vial,vice,vied,vine,vino,viol,visa",
    "vise,volt,vote,vows,wade,wads,waft,wage,wags,waif,wail,wain,wait,wake",
    "wale,walk,wall,want,ward,warm,warn,warp,wars,wart,wash,wasp,watt,wave",
    "ways,weak,weal,wean,wear,webs,weed,week,weep,weir,well,went,were,west",
    "wets,wham,what,when,whet,whig,whim,whin,whip,whir,whit,whoa,whom,wick",
    "wide,wife,wild,wile,will,wilt,wind,wine,wing,wink,wins,wipe,wire,wish",
    "wisp,with,wits,wive,woke,wolf,wont,wood,woof,wool,word,work,worm,worn",
    "wove,wrap,wren,writ,xray,yaks,yale,yams,yard,yarn,yawn,yaws,year,yell",
    "yelp,yews,yoga,yoke,yolk,your,yule,zany,zeal,zero,zest,zinc,zing,zips",
    "zone,zoom,zoos",
    "boon,comb,coom,cord,doom,fawn,loon,moan,mown,pawn,sawn,soak,yawn",
  ].join(",").split(",");
  var WORDS5 = [
    "alone,along,among,arise,arose,batch,beach,beads,beard,beast,beats,beeps,being,belly",
    "belts,bench,bends,berry,bests,billy,binge,bingo,bites,black,blank,blast,bleak,bleed",
    "blend,blind,blink,block,blond,blood,bloom,blown,blows,blush,board,boast,boats,bobby",
    "bogus,boils,bolts,bonds,bones,bonus,booby,books,booms,boost,booth,boots,booty,bored",
    "bores,bough,bowls,boxed,boxer,boxes,brace,braid,brain,brake,brand,brash,brass,brave",
    "bread,break,breed,brick,bride,brims,brine,bring,brisk,broad,broke,brook,broom,broth",
    "brown,brows,brush,bulbs,bulky,bulls,bully,bunch,bunks,burns,bushy,busts,cages,cakes",
    "calls,calms,canes,cards,cares,carry,carts,cases,casks,casts,catch,caves,cease,cells",
    "cents,champ,chaos,chaps,chase,cheap,cheat,check,cheek,cheer,chefs,chess,chest,chime",
    "chins,chips,choke,chomp,chord,chore,chose,chuck,chunk,cider,cinch,cited,clamp,clams",
    "clash,clasp,class,claws,cling,clink,clips,cloak,clock,clone,close,clown,cluck,clump",
    "clung,coach,coast,coats,codes,coils,coins,colds,comet,cones,cooks,cools,coops,cords",
    "cores,corks,corns,costs,couch,cough,coupe,coups,coven,cover,covet,crack,cramp,crane",
    "crash,crate,craze,crazy,cream,creed,creek,creep,crest,crews,cribs,cried,cries,crime",
    "crimp,crisp,crock,crook,cross,crowd,crown,crows,crush,crust,curbs,cured,cures,curly",
    "curry,dales,dames,dares,darns,darts,dates,dawns,deals,dealt,debts,decks,deeds,deems",
    "deeps,deers,dense,dents,desks,dices,dimes,dines,dings,disco,discs,disks,ditch,dived",
    "diver,dives,doers,doles,dolls,dolly,domes,dooms,doors,dopes,doses,dough,doves,downs",
    "drags,drain,drank,drape,drawn,draws,dread,dream,dried,dries,drink,drive,drone,drove",
    "drown,drunk,ducks,ducts,duels,duets,dulls,dunes,dunks,dupes,dusky,dusts,dusty,dutch",
    "dwell,eases,facts,faded,fades,fails,faint,falls,fangs,fares,farms,fates,fears,feast",
    "feeds,feels,fence,fends,fever,filed,files,fills,films,finch,finds,fines,fired,fires",
    "firms,fists,fives,fixed,fixes,flank,flaps,flash,flask,flats,flaws,fleas,flees,fleet",
    "flesh,flies,fling,flint,flips,flirt,flock,flood,floor,flour,flown,flows,flush,foams",
    "foils,folds,folks,folly,foods,fools,foots,fords,forks,forms,forts,foxes,frank,frays",
    "freak,freed,frees,fresh,fried,fries,frisk,froth,frown,fuels,fully,funds,furry,fused",
    "gains,gales,games,gasps,gates,gazes,gears,geeks,germs,giant,gifts,gills,girls,given",
    "giver,glass,glide,glint,globe,gloom,gloss,glove,glows,goals,goats,golfs,gongs,goods",
    "goofs,goons,gowns,grabs,grace,grade,grain,grand,grant,grape,graph,grasp,grass,grate",
    "grave,gravy,grays,graze,great,greed,green,greet,grind,groan,groin,groom,gross,grove",
    "growl,grown,grows,grunt,guide,guise,gulfs,gulls,gulps,gusto,gusts,hacks,hails,hairs",
    "haled,hales,halfs,halls,halts,hands,hangs,hanks,hares,harms,harps,hatch,hated,hates",
    "hauls,heads,heals,heaps,heard,hears,heart,heats,heeds,heels,heirs,helms,helps,herbs",
    "herds,hides,hills,hints,hired,hires,hobby,hocks,holds,holes,holly,homes,honed,hones",
    "honks,hoods,hoofs,hooks,hoops,hoots,hopes,horns,hoses,hosts,hours,hover,howls,hunts",
    "hurls,hurry,hurts,husky,items,jacks,jails,jeans,jeeps,jelly,jests,jingo,jinks,jived",
    "jives,jocks,joins,joked,jokes,jolly,jolts,jones,joyed,junks,keeps,kelly,kicks,kills",
    "kilns,kinds,kings,kited,kites,knack,knits,knobs,knots,known,knows,laced,laces,lacks",
    "lades,lairs,lakes,lands,lanes,larch,lasts,latch,laths,lawns,leads,leaks,leans,leapt",
    "lease,leash,least,leeks,lefts,lends,level,lever,licks,lifts,liked,likes,limbs,limes",
    "lined,linen,liner,lines,lingo,links,lipid,lists,lived,lives,livid,loads,loans,locks",
    "lofty,loner,longs,looks,looms,loops,loots,lords,loser,loses,loved,lover,loves,lower",
    "lulls,lunch,lungs,lured,lurks,lusty,maces,mails,mains,makes,males,malls,malts,manes",
    "march,mares,marks,marry,marsh,marts,masks,masts,match,mates,maths,mazes,meals,meats",
    "meets,melts,mends,menus,mercy,merry,miles,milky,mills,minds,mines,mints,minus,miser",
    "misty,mixed,mixes,moans,moats,mocks,model,modem,modes,molds,moles,molts,monks,moods",
    "moons,moors,mores,moths,moved,mover,moves,mowed,mower,mucks,mulch,mules,munch,mused",
    "muses,mushy,musky,musty,muted,mutes,mutts,myths,nails,names,nears,necks,needs,nerds",
    "nests,never,newer,nines,nodes,nooks,noons,norms,noses,noted,notes,nouns,ousts,owing",
    "packs,pacts,pages,pails,pains,paint,pairs,pales,palms,pants,parks,parts,party,patch",
    "paths,paved,paves,peace,peach,peaks,peals,pearl,pears,pecks,peeks,peels,peers,pelts",
    "pence,perch,pests,phase,phone,picks,piles,pinch,pines,pinks,pints,pitch,place,plane",
    "plans,plant,plate,plead,pleas,plied,plier,plies,plods,plots,plows,ploys,pluck,plugs",
    "plumb,plume,plump,plums,plush,poems,poets,point,poker,poles,polls,ponds,pools,porch",
    "ports,posed,poses,posts,pouch,pours,pouts,power,prank,prays,price,pride,prime,print",
    "prize,probe,prose,prove,prowl,pulls,punch,pushy,races,racks,raged,raids,rails,rains",
    "rainy,ranks,rants,rated,rates,raved,raven,reach,react,reads,ready,rears,reeds,reels",
    "reins,rents,rests,rider,rings,riots,riper,risen,rises,river,roads,roams,roars,roast",
    "robes,rocks,rocky,roles,rolls,roofs,rooms,roots,ropes,roses,rough,rover,ruder,ruins",
    "ruled,ruler,rules,rungs,rusty,sacks,safer,sails,saint,sales,saved,saver,saves,savor",
    "scale,scalp,scans,scare,scarf,scene,scent,scope,score,scorn,scout,seals,seams,seats",
    "seeds,seeks,seems,sells,sends,sense,seven,sever,shack,shade,shaft,shake,shale,shall",
    "shame,shank,shape,share,shark,sharp,shave,shawl,shear,sheds,sheen,sheep,sheer,sheet",
    "shelf,shell,shift,shine,ships,shirt,shock,shoes,shone,shook,shore,short,shots,shout",
    "shown,showy,sides,silky,silly,since,singe,sings,sinks,sites,sizes,skate,skews,skids",
    "skill,skins,skirt,skull,slack,slams,slaps,slate,slave,sleds,sleek,sleep,sleet,slept",
    "slice,slide,slime,sling,slips,slits,slots,slows,slugs,slump,slung,slush,smack,small",
    "smart,smear,smell,smelt,snack,snail,snake,snaps,snare,snarl,sneak,sneer,snips,snobs",
    "snore,snort,snows,snowy,soaks,soaps,soars,socks,softy,soils,songs,sooty,sores,sorts",
    "souls,soups,sours,space,spade,spank,spare,spark,speak,spear,speck,speed,spell,spelt",
    "spend,spent,spice,spill,spine,spins,spire,spite,sport,spots,spout,spurs,stabs,stack",
    "stage,stall,stare,stars,start,state,stays,steak,steal,steam,steel,steep,steer,stems",
    "steps,stews,stick,still,sting,stirs,stock,stole,stone,stony,stops,store,stork,storm",
    "story,stout,stove,stows,strut,stubs,studs,study,stuns,stunt,style,sucks,suite,sulky",
    "sully,surly,swabs,swans,swaps,sways,swear,sweat,sweep,sweet,swell,swept,swift,swine",
    "swing,swipe,sword,sworn,swung,tacks,tacky,tails,taint,takes,tales,talks,tanks,taped",
    "tapes,tarts,tasks,taxed,teach,teams,tears,tease,tells,tends,tense,tents,terms,tests",
    "texts,thank,thick,thing,think,those,ticks,tides,tiles,tilts,times,tines,tints,tired",
    "toast,toils,tolls,toned,tones,tools,tooth,touch,tough,tours,towel,tower,towns,trace",
    "track,tract,trade,trail,train,trams,traps,trash,trays,tread,treat,trees,treks,trend",
    "tribe,trice,trick,trims,trips,truck,trust,tubes,tucks,tunes,turfs,turks,turns,tusks",
    "twain,tweed,tweet,types,tyres,unite,units,vases,veals,veers,veils,veins,vents,verbs",
    "vests,vials,vines,vivid,volts,votes,wades,wafts,wages,waifs,wails,waits,wakes,walks",
    "walls,wands,wants,wards,warms,warns,warps,wasps,watch,watts,waves,weeds,weeks,weeps",
    "wells,whale,wheat,while,whine,whips,white,whole,whose,wicks,wider,winds,wines,wings",
    "winks,wipes,wires,wiser,witch,wives,wolfs,woods,words,works,worms,woven,wraps,wring",
    "write,wrong,wrote,yards,yarns,yawns,years,yeast,yells,yelps,yokes,yolks,zones,zooms",
    "angry,apple,awake,brain,brown,chain,chair,class,clean,cloud,crash,cycle,dance,dirty,dream,earth,fresh,glass,grape,grass,green,happy,horse,house,laugh,lemon,light,lucky,melon,mouse,music,night,paper,peach,pearl,phone,photo,piano,plain,quick,quiet,radio,rainy,sheep,shirt,short,sleep,smile,snake,sunny,sweet,table,tiger,total,train,treat,video,watch,water,world,write,zebra",
  ].join(",").split(",");

  // Seeded random: small mulberry32, so the daily tower is the same for
  // everyone on the same date and demo states stay deterministic.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Pick a solvable pair from a word list: random start, BFS outward under
  // the locked-letter rule, then take a target 3-6 steps away. Returns
  // { start, target, locked, par } or null when no pair was found.
  function pickPair(words, length, rng, minDist, maxDist) {
    var tries = 0;
    while (tries < 400) {
      tries++;
      var start = words[Math.floor(rng() * words.length)];
      var locked = Math.floor(rng() * length);
      var dist = window.WordLadder.bfsDistances(start, words, locked);
      var cands = [];
      for (var w in dist) {
        if (dist[w] >= minDist && dist[w] <= maxDist) cands.push(w);
      }
      if (!cands.length) continue;
      var target = cands[Math.floor(rng() * cands.length)];
      return { start: start, target: target, locked: locked, par: dist[target] };
    }
    return null;
  }

  // Build a tower: floors 1..n, word length grows 4 -> 5, and each floor's
  // target becomes the next floor's start, so the climb is one long chain.
  function buildTower(seed, floors) {
    var rng = mulberry32(seed);
    var tower = [];
    var startWord = null;
    for (var f = 0; f < floors; f++) {
      var len = f < 5 ? 4 : 5;
      var list = len === 4 ? WORDS4 : WORDS5;
      var pair = null;
      var guard = 0;
      while (!pair && guard < 40) {
        guard++;
        if (startWord && startWord.length === len) {
          var locked = Math.floor(rng() * len);
          var dist = window.WordLadder.bfsDistances(startWord, list, locked);
          var cands = [];
          for (var w in dist) {
            if (dist[w] >= 3 && dist[w] <= 6 && w !== startWord) cands.push(w);
          }
          if (cands.length) {
            var target = cands[Math.floor(rng() * cands.length)];
            pair = { start: startWord, target: target, locked: locked, par: dist[target] };
          }
        } else {
          pair = pickPair(list, len, rng, 3, 6);
        }
      }
      if (!pair) return null;
      tower.push({
        floor: f + 1, length: len, start: pair.start,
        target: pair.target, locked: pair.locked, par: pair.par,
      });
      startWord = pair.target;
    }
    return tower;
  }

  // Daily seed from a YYYY-MM-DD date string.
  function dailySeed(dateStr) {
    var n = 0;
    for (var i = 0; i < dateStr.length; i++) n = (n * 31 + dateStr.charCodeAt(i)) >>> 0;
    return n || 7;
  }

  window.WORD_LADDER_WORDS4 = WORDS4;
  window.WORD_LADDER_WORDS5 = WORDS5;
  window.WordLadderWords = {
    WORDS4: WORDS4, WORDS5: WORDS5,
    mulberry32: mulberry32, pickPair: pickPair,
    buildTower: buildTower, dailySeed: dailySeed,
  };
})();

const u = id => `https://images.unsplash.com/photo-${id}?w=700&q=75&auto=format&fit=crop`
const raw = [
['cricket','Cricket','1531415074968-036ba1b575da','English Willow Bat|Strikr|5499|6999|SH,LH;Leather Match Ball|Strikr|649|799;Batting Gloves|Vantage|1199|1599|Youth,Adult'],
['football','Football','1579952363873-27f3bade9f55','Match Football|Vantage|1299|1699|4,5;Grip Goalkeeper Gloves|Apex|999|1399|8,9,10;Shin Guards|Apex|449|599|S,M,L'],
['basketball','Basketball','1546519638-68e109498ffc','Indoor Basketball|Apex|1499|1999|6,7;Portable Hoop Stand|Hoopline|8999|11999;Arm Sleeve|Hoopline|349|499|M,L'],
['badminton','Badminton','1626224583764-f87db24ac4ea','Carbon Racket|Featherlite|2299|2999|3U,4U;Feather Shuttles, 12|Featherlite|899|1099;Racket Kit Bag|Vantage|1399|1899'],
['tennis','Tennis','1622279457486-62dcc4a431d6','Graphite Racket|Baseline|4999|6499|G2,G3;Tennis Balls, 6|Baseline|549|699;Vibration Dampeners|Baseline|249|349'],
['fitness','Fitness and gym','1534438327276-14e5300c3a48','Hex Dumbbell Pair|Ironform|2799|3499|5 kg,10 kg;Yoga Mat|Ironform|799|1199;Resistance Band Set|Apex|699|999'],
['running','Running accessories','1542291026-7eec264c27ff','Hydration Belt|Stride|899|1199;GPS Running Watch|Stride|7499|8999;Reflective Vest|Stride|399|549|M,L'],
['sportswear','Sportswear and shoes','1517836357463-d25dfeac3438','Cushioned Running Shoes|Stride|3999|5499|7,8,9,10;Dry-Fit Tee|Vantage|599|899|S,M,L,XL;Training Shorts|Vantage|699|999|S,M,L,XL'],
['swimming','Swimming','1530549387789-4c1017266635','Anti-Fog Goggles|Aquor|699|999;Silicone Swim Cap|Aquor|299|399;Training Fins|Aquor|1599|1999|S,M,L'],
['outdoor','Outdoor sports','1504280390367-361c6d9f38f4','Two-Person Tent|Summit|4499|5999;Trekking Poles|Summit|1299|1799;40L Rucksack|Summit|2499|3299']]
export const categories = raw.map(([id,name,img]) => ({id,name,img:u(img)}))
export const products = raw.flatMap(([cat,cname,img,list]) => list.split(';').map(s => {
  const [name,brand,price,mrp,v] = s.split('|')
  return {name,brand,cat,cname,img:u(img),price:+price,mrp:+mrp,variants:v?v.split(','):[]}
})).map((p,i) => ({...p,id:i+1,rating:+(3.8+(i*7%12)/10).toFixed(1),sold:40+(i*137%900),stock:i%13===12?0:5+i%20,
  desc:`${p.name} by ${p.brand}, built for regular ${p.cname.toLowerCase()} training and match play.`}))

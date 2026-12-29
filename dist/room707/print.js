// Reference image size, left, top, width, height and fall across the print.
const cake=[860,792,201,148,149,10]
const frames={
 desk:[1280,885,395,148,77,14],room:[1600,963,825,67,43,3],cake,wish:cake,
 'orbit-1':[840,500,436,34,22,2],'orbit-2':[840,493,439,34,22,3],
 'orbit-3':[840,486,442,33,22,5],'orbit-4':[840,479,444,31,21,6],
 orbit1:[840,511,433,35,22,1],orbit2:[840,515,430,35,22,-1],
 orbit3:[840,519,426,35,22,-2],orbit4:[840,522,421,35,22,-3]
}
export function placePrint(art,name){
 const frame=frames[name]
 art.replaceChildren()
 if(!frame)return
 const [d,x,y,w,h,fall]=frame,print=document.createElement('span')
 print.style.cssText='position:absolute;background:linear-gradient(#fe9a9320,#ff888833),url(polaroid.webp) center 40%/cover;transform-origin:0 0'
 Object.assign(print.style,{left:x*100/d+'%',top:y*100/d+'%',width:w*100/d+'%',height:h*100/d+'%',transform:'skewY('+Math.atan(fall/w)+'rad)'})
 art.append(print)
}

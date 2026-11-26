import { FaceLandmarker, FilesetResolver } from '/vendor/mediapipe/vision_bundle.mjs';

const MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task';
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export async function runLiveness(video, onProgress) {
  const vision=await FilesetResolver.forVisionTasks('/vendor/mediapipe/wasm');
  const detector=await FaceLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:MODEL},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});
  let stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  video.srcObject=stream;await video.play();
  let blink=0,closed=false,upDown=0,leftRight=0,lastPitch=0,lastYaw=0,raf;
  const stop=()=>{cancelAnimationFrame(raf);stream.getTracks().forEach(t=>t.stop());detector.close();};
  const frame=()=>{const r=detector.detectForVideo(video,performance.now()),p=r.faceLandmarks?.[0];if(p){
    const left=d(p[159],p[145])/d(p[33],p[133]),right=d(p[386],p[374])/d(p[362],p[263]);const ear=(left+right)/2;
    if(ear<.18)closed=true;if(closed&&ear>.23){blink++;closed=false}
    const eyeY=(p[159].y+p[386].y)/2,eyeX=(p[33].x+p[263].x)/2;
    const pitch=p[1].y-eyeY,yaw=p[1].x-eyeX;
    if(Math.abs(pitch-lastPitch)>.022){upDown++;lastPitch=pitch}
    if(Math.abs(yaw-lastYaw)>.03){leftRight++;lastYaw=yaw}
    onProgress({blink:Math.min(blink,5),upDown:Math.min(upDown,2),leftRight:Math.min(leftRight,3),face:true});
  } else onProgress({blink,upDown,leftRight,face:false});raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame);return stop;
}

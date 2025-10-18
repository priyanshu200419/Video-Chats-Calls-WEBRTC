export async function getUserMedia(constraints = { audio: true, video: true }){
  return await navigator.mediaDevices.getUserMedia(constraints);
}

export async function getDisplay(){
  return await (navigator.mediaDevices).getDisplayMedia({ video: true, audio: true });
}

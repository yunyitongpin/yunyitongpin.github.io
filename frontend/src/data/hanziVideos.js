// 汉字短片成片位于 public/video/<字>.mp4，封面取自视频画面 public/video/<字>.jpg。
const videoAsset = (char, ext) => `${import.meta.env.BASE_URL}video/${encodeURIComponent(char)}.${ext}`

const clips = [
  ['呼', 50],
  ['啊', 50],
  ['坏', 40],
  ['城', 50],
  ['府', 50],
  ['恩', 50],
  ['村', 50],
  ['棵', 50],
  ['炒', 50],
  ['烂', 50],
  ['穿', 39],
  ['胡', 50],
  ['胶', 50],
  ['袋', 50],
  ['费', 43],
  ['领', 50],
  ['驾', 46],
  ['骄', 48],
]

export const hanziVideos = clips.map(([char, seconds], index) => ({
  id: index + 1,
  char,
  seconds,
  duration: `${seconds}秒`,
  videoUrl: videoAsset(char, 'mp4'),
  poster: videoAsset(char, 'jpg'),
  source: '豆包 AI 生成',
}))

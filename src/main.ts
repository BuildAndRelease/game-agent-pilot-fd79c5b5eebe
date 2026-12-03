import Phaser from 'phaser';
import './style.css';

type State = 'ready' | 'playing' | 'won' | 'lost';
const points: Array<[number, number]> = [[90,100],[300,200],[150,300],[310,95],[80,240],[240,300]];
const score = document.querySelector<HTMLOutputElement>('#score')!;
const time = document.querySelector<HTMLOutputElement>('#time')!;
const status = document.querySelector<HTMLParagraphElement>('#status')!;
const start = document.querySelector<HTMLButtonElement>('#start')!;

class Stars extends Phaser.Scene {
  state: State = 'ready';
  count = 0;
  remaining = 20_000;
  target?: Phaser.GameObjects.Star;
  halo?: Phaser.GameObjects.Arc;
  timerLabel = 20;
  constructor() { super('stars'); }
  create() {
    for (let i = 0; i < 30; i++) {
      const x = (i * 97 + 18) % 400, y = (i * 61 + 20) % 400;
      this.add.circle(x, y, i % 3 === 0 ? 2 : 1, 0xa8bab2, 0.35);
    }
    this.halo = this.add.circle(points[0][0], points[0][1], 35, 0xefd081, 0.08);
    this.target = this.add.star(points[0][0], points[0][1], 5, 13, 29, 0xf5d382).setStrokeStyle(2, 0xffe4a9);
    this.target.setInteractive({useHandCursor:true});
    this.target.on('pointerdown', () => this.collect());
    start.addEventListener('click', this.begin);
    this.events.once('shutdown', () => start.removeEventListener('click', this.begin));
    Object.assign(window, {demoTest: {state: () => this.state, target: () => this.target ? {x:this.target.x,y:this.target.y} : null, count: () => this.count}});
  }
  begin = () => {
    this.state = 'playing'; this.count = 0; this.remaining = 20_000; this.timerLabel = 20;
    score.value = '0 / 6'; time.value = '20 秒'; status.textContent = '点击亮起的星星。';
    start.textContent = '重新开始'; this.target!.setVisible(true); this.halo!.setVisible(true); this.place();
  };
  place() {
    const [x,y] = points[this.count % points.length];
    this.target!.setPosition(x,y); this.halo!.setPosition(x,y);
  }
  collect() {
    if (this.state !== 'playing') return;
    this.count++; score.value = this.count + ' / 6';
    const flash = this.add.circle(this.target!.x, this.target!.y, 24, 0xf5d382, 0.5);
    this.tweens.add({targets:flash,scale:2.4,alpha:0,duration:280,onComplete:()=>flash.destroy()});
    if (this.count === 6) {this.finish(true);return;}
    this.place();
  }
  finish(won:boolean) {
    this.state = won ? 'won' : 'lost'; this.target!.setVisible(false); this.halo!.setVisible(false);
    status.textContent = won ? '收集完成！你找到了所有星光。' : '时间到了，再试一次吧。';
    start.textContent = '再玩一次';
  }
  update(_now:number, delta:number) {
    if (this.state !== 'playing') return;
    this.remaining = Math.max(0,this.remaining-delta);
    const next = Math.ceil(this.remaining/1000);
    if (next !== this.timerLabel) {time.value=next+' 秒';this.timerLabel=next;}
    if (this.remaining === 0) this.finish(false);
  }
}
const game = new Phaser.Game({type:Phaser.AUTO,parent:'game',width:400,height:400,backgroundColor:'#172d29',scene:[Stars],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}});
window.addEventListener('pagehide',()=>game.destroy(true),{once:true});

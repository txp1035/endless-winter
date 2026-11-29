import list from '@/pages/521/榜单积分详情.json';
import { editSetting, getSetting } from '@/utils/getData';
import { useRequest } from '@umijs/max';
import { Switch } from 'antd';
import { Link } from 'umi';
import data from './data 乔伊数据.json';

const jc = 0.18;

const dataM = {
  消耗1个火晶微粒: 1894,
  消耗1个火晶: 1665,
  消耗1个精炼火晶: 150,
  消耗1个秘银: 50, //10
  参与1次心愿小筑: 120,
  消耗1分钟加速: 50956,
  消耗1个传说英雄信物: 1500,
  领主宝石最高评分提升1点: 107000,
  消耗1个专家印记: 80,
  消耗1本学识之书: 14200,
  宠物突破评分提高1点: 28000,
  消耗1个普通野性印记进行宠物洗练: 678,
  消耗1个高级野性印记进行宠物洗练: 37,
  发起集结击败1只冰原巨兽: 230,
  消耗1个英雄装备专精能源石: 750, // 6
  训练1个11级士兵: 300468,
  领主装备最高评分提升1点: 1,
};
const data1 = Object.entries(list[0].最强王国).map(([key, value]) => {
  const data = value * (dataM[key] || 0) * 1.18;
  console.log(key, data);
  return data;
});

console.log(data1.reduce((pre, cur) => pre + cur, 0));
export default function index() {
  const {
    data: 控制预约,
    error,
    loading,
  } = useRequest(async () => {
    const 控制预约 = await getSetting();
    return { data: 控制预约[0].value };
  });
  console.log(data);
  let 离线 = 0;
  let 在线 = 0;
  Object.entries(data['1级']).map(([key, value]) => {
    if (!['20', '17', '14', '10', '7', '升级'].includes(key)) {
      离线 = 离线 + value;
    }
    if (!['20', '10', '升级'].includes(key)) {
      在线 = 在线 + value;
    }
  });
  const 总分 =
    6 * 在线 * 1.5 +
    10 * 离线 * 1.5 +
    (data['1级'][20] + data['1级'][10]) * 1.5;
  return (
    <div>
      <Switch
        value={控制预约}
        onChange={(value) => {
          editSetting({ id: 'eba325d6a8', value: value, memo: '控制预约' });
        }}
      />
      <Link to="/list">小榜排名</Link>
      <div>离线：{离线}</div>
      <div>在线：{在线}</div>
      <div>总分：{总分}</div>
    </div>
  );
}

import { IS_DEV } from '@/constants';
import {
  PageContainer,
  ProDescriptionsItemProps,
  ProTable,
} from '@ant-design/pro-components';
import { Button, Modal, Tooltip } from 'antd';
import dayjs from 'dayjs';
import React, { useState } from 'react';
import data from './data';
import ListDetails from './榜单积分详情.json';
import nameList1 from './游戏名数据.json';
import 白名单 from './白名单.json';

const nameList = nameList1.filter((item) => !item.异常状态);

const 国战低保分 = 1320000;

const 升档 = {
  // '（开心就好）': { number: 1, 原因: '国战负责王城驻防，愿意砖石加速进王城' },
  // '大锤，2808颜值担当': {
  //   number: 1,
  //   原因: '国战负责王城驻防，愿意砖石加速进王城',
  // },
  // 十二丶: { number: 1, 原因: '国战负责王城驻防，愿意砖石加速进王城' },
  // '小贝丶（发呆中）': {
  //   number: 1,
  //   原因: '国战负责王城驻防，愿意砖石加速进王城',
  // },
  // 我也要死吗: { number: 1, 原因: '国战负责王城驻防，愿意砖石加速进王城' },
  // 糕糕ovo: { number: 1, 原因: '国战负责王城驻防，愿意砖石加速进王城' },
};

function 默认小号对应的大号名字() {
  const list = {};
  nameList
    .filter((item) => item.小号)
    .forEach((item) => {
      item.小号?.forEach((item1) => {
        const 小号 = nameList.find((item2) => item2.id === item1);
        list[小号?.名字[0]] = item.名字[0];
      });
    });
  return list;
}

const 小榜名次对应的奖励 = {
  小榜: {
    1: 50000,
    2: 30000,
    3: 18000,
    4: 10000,
    5: 10000,
    6: 6500,
    7: 6500,
    8: 6500,
    9: 6500,
    10: 6500,
  },
  冻土和野兽: {
    1: 20000,
    2: 12000,
    3: 7500,
    4: 4500,
    5: 4500,
    6: 2500,
    7: 2500,
    8: 2500,
    9: 2500,
    10: 2500,
  },
  领主总: {
    1: 40000,
    2: 24000,
    3: 14000,
    4: 14000,
    5: 9000,
    6: 9000,
    7: 9000,
    8: 9000,
    9: 9000,
    10: 9000,
  },
  领主阶段: {
    1: 14000,
    2: 8500,
    3: 5000,
    4: 2500,
    5: 2500,
    6: 2500,
    7: 2500,
    8: 2500,
    9: 2500,
    10: 2500,
  },
};
const 名字映射 = {};
const 名字详情映射 = {};
nameList.forEach((element) => {
  名字详情映射[element.名字[0]] = {
    id: element.id,
    是否移民: element.是否移民,
  };
  element.名字.forEach((item) => {
    名字映射[item] = element.名字[0];
  });
});
const 国战榜单积分详情 = ListDetails[0].最强王国;
const 各榜单转换比例 = Object.fromEntries(
  Object.entries(ListDetails[1]).map(([key, value]) => {
    let 总比例分 = 0;
    const newValue = Object.entries(value)
      .filter(([key1, _]) => {
        if (key1 in 国战榜单积分详情) {
          return true;
        }
        return false;
      })
      .map(([key1, value1]) => {
        // 返回的比例是国战比其他，要转换比例就是其他乘以这个转换比例
        const 比例分 = Number((国战榜单积分详情[key1] / value1).toFixed(2));
        总比例分 = 总比例分 + 比例分;
        return [key1, 比例分];
      });
    const 平均比例分 = Number((总比例分 / newValue.length).toFixed(2));
    return [key, { 详情: newValue, 平均比例分 }];
  }),
);

// 动态列，名字，积分排名

const dynamicColumns = Object.keys(data)
  .filter((item) => {
    if (item.includes('国战') || item.includes('大作战')) {
      return true;
    }
    return false;
  })
  .map((item) => {
    return {
      title: item + '积分',
      dataIndex: item,
      valueType: 'text',
      width: 160,
      render(dom) {
        return (
          <div>
            <Tooltip
              title={
                <div>
                  {Object.entries(dom).map(([key, value]) => {
                    return (
                      <div>
                        {key}：{value}
                      </div>
                    );
                  })}
                </div>
              }
            >
              <a>详情</a>
            </Tooltip>
            <span style={{ marginLeft: 10 }}>
              {/* {dom.组织 ? dom.组织 + ' ' : ''} */}
              {dom.积分 || ''}
            </span>
          </div>
        );
      },
    };
  });

function 名字数据重复查询(data) {
  const newData = data.map((item) => item.名字);
  if (new Set(newData).size !== newData.length) {
    throw new Error('名字重复');
  }
}

function processFractionData(data, key) {
  名字数据重复查询(data);
  const 分数转移数据 = [];
  const 持有分数数据 = [];
  const list = 默认小号对应的大号名字();
  let 使用默认小号 = true;
  JSON.parse(JSON.stringify(data)).forEach((element, index) => {
    // 临时用分数决定，不转分
    if (index === 0 && element.分数 === 71520601) {
      使用默认小号 = false;
    }
    const obj = {
      ...element,
      自身分数: element.分数,
      名字: 名字映射[element.名字] || element.名字,
    };
    if (obj.等级) {
      obj.分数 = obj.自身分数 * 0.5;
      obj.打折后分数 = obj.自身分数 * 0.5;
    }
    if (obj.分数转移 === obj.名字) {
      console.log('错误', obj);
    }
    if (obj.名字 in list && !obj.分数转移 && 使用默认小号) {
      obj.分数转移 = list[obj.名字];
    }
    if (obj.分数转移) {
      obj.分数转移 = 名字映射[element.分数转移] || obj.分数转移;
      分数转移数据.push(obj);
    } else {
      持有分数数据.push(obj);
    }
  });
  分数转移数据.forEach((element) => {
    const 持有分数人 = 持有分数数据.find(
      (item) => item.名字 === element.分数转移,
    );
    if (持有分数人) {
      持有分数人.分数 = 持有分数人.分数 + element.分数;
      持有分数人.其他分数来自 =
        (持有分数人.其他分数来自 || '') +
        ' ' +
        element.名字 +
        '-' +
        element.分数;
      element.分数 = 0;
    } else {
      持有分数数据.push({
        名字: element.分数转移,
        分数: element.分数,
        其他分数来自: element.名字 + '-' + element.分数,
        自身分数: 0,
        总排名: '无',
      });
      element.分数 = 0;
    }
  });
  return [...分数转移数据, ...持有分数数据]
    .sort((a, b) => b.分数 - a.分数)
    .map((item, index, arr) => {
      const obj = { ...item };
      let 基数 = 国战低保分;
      obj.分数 = obj.分数 || 0;
      obj.转换分数 = 0;
      if (key.includes('国战')) {
        obj.转换分数 = obj.分数;
      }
      const list = Object.keys(ListDetails[1]);
      for (let index = 0; index < list.length; index++) {
        const element = list[index];

        if (key.includes(element)) {
          obj.转换分数 = Number(
            (obj.分数 * 各榜单转换比例[element].平均比例分).toFixed(2),
          );
          if (key.includes('领主总')) {
            obj.名次分数 =
              (obj.转换分数 * 小榜名次对应的奖励.领主总[Number(obj.排名)]) /
              小榜名次对应的奖励.领主总[1];
          } else if (key.includes('领主')) {
            obj.名次分数 =
              (obj.转换分数 * 小榜名次对应的奖励.领主阶段[Number(obj.排名)]) /
              小榜名次对应的奖励.领主阶段[1];
          } else if (['野兽', '冻土'].includes(element)) {
            obj.名次分数 =
              (obj.转换分数 * 小榜名次对应的奖励.冻土和野兽[Number(obj.排名)]) /
              小榜名次对应的奖励.冻土和野兽[1];
          } else if (key.includes('军备') || key.includes('士官')) {
            obj.名次分数 =
              (obj.转换分数 * 小榜名次对应的奖励.小榜[Number(obj.排名)]) /
              小榜名次对应的奖励.小榜[1];
          }
          break;
        }
      }
      if (obj.名次分数) {
        obj.积分 = Number((obj.名次分数 / 基数).toFixed(2));
      } else {
        obj.积分 = Number((obj.转换分数 / 基数).toFixed(2));
      }

      return obj;
    });
}
/**
 * 源数据处理，一个数据为一列数据
 * 以名字分类每个榜单对应数据对应到名字里
 * 分数处理：各榜单分数转换计算，分数转移计算
 */
const objData = {};
Object.entries(data).forEach(([key, value]) => {
  const newData = processFractionData(value, key);
  newData.forEach(({ 名字, ...element }) => {
    const 新名字 = 名字映射[名字] || 名字;
    if (objData[新名字]) {
      objData[新名字][key] = element;
    } else {
      objData[新名字] = {};
      objData[新名字][key] = element;
    }
  });
});
const number = { 一档: 0, 二档: 0, 三档: 0, 四档: 0 };
const number议会情况 = { 一档: 0, 二档: 0, 三档: 0, 四档: 0 };
const 议会 = [
  '488303971', //三大大
  '488106222', //愚者丶
  '487418078', //初九丶
  '489664664', //道锤冥墟（玄幻版）
  '488451573', //小二终于要熬成掌柜了
  '488696770', //十二丶
  // '487516373', //往事如风丶
  '534403547', //闪闪闪
  '489105630', //亚奇洛贝
].map((item) => {
  const 人 = nameList.find((item1) => item1.id === item);
  return 人?.名字[0];
});

const 最终数据 = Object.entries(objData)
  .map(([key, value]) => {
    const 总积分 = Object.entries(value)
      .filter((item) => {
        if (item[0].includes('国战') || item[0].includes('大作战')) {
          const newStr = item[0].replace('国战', '').replace('大作战', '');

          if (+dayjs(newStr) >= +dayjs('20260201')) {
            return true;
          }
          return false;
        }
        return false;
      })
      .reduce((pre, cur) => {
        return Number((pre + cur[1].积分).toFixed(2));
      }, 0);
    const 小榜积分 = Object.entries(value)
      .filter((item) => {
        if (item[0].includes('国战') || item[0].includes('大作战')) {
          return false;
        }
        return true;
      })
      .reduce((pre, cur) => {
        return Number((pre + cur[1].积分).toFixed(2));
      }, 0);
    const 综合积分 = Number((总积分 - 小榜积分).toFixed(2));
    const item = {
      名字: key,
      id: 名字详情映射[key]?.id || '',
      是否移民: 名字详情映射[key]?.是否移民 ? 1 : 0,
      ...value,
      总积分,
      小榜积分,
      综合积分,
      一期积分: value[Object.keys(data)[0]]?.积分 || 0,
      二期积分: value[Object.keys(data)[1]]?.积分 || 0,
    };
    const obj = { ...item };
    return obj;
  })
  .sort((a, b) => b.总积分 - a.总积分)
  .sort((a, b) => a.是否移民 - b.是否移民)
  .map((item, index, arr) => {
    const obj = { ...item };
    const 第一名积分 = arr[0].总积分;
    // const 一档 = 第一名分数占比 - 2 * 档位阶段;
    // const 二档 = 第一名分数占比 - 4 * 档位阶段;
    // const 三档 = 最后一名分数占比;
    const 一档 = 第一名积分 / 2;
    const 二档 = 第一名积分 / 4;
    const 三档 = 第一名积分 / 8;
    const 四档 = 第一名积分 / 16;
    // const 是一档 = obj.总积分 >= 一档;
    // const 是二档 = obj.总积分 >= 二档 && obj.总积分 < 一档;
    // const 是三档 = obj.总积分 >= 三档 && obj.总积分 < 二档;
    // const 是四档 = obj.总积分 >= 四档 && obj.总积分 < 三档;
    const 是一档 = index + 1 <= 6;
    const 是二档 = index + 1 <= 18 && index + 1 > 6;
    const 是三档 = index + 1 <= 42 && index + 1 > 18;
    const 是四档 = index + 1 <= 100 && index + 1 > 42 && obj.总积分 !== 0;
    // const { 名字, 小榜积分, 总积分, 档位, 综合积分, ...详情 } = obj;
    // const 是五档 = index + 1 > 100 && obj.总积分 / Object.keys(详情).length > 9;
    if (是一档) {
      obj.档位 = 1;
    } else if (是二档) {
      obj.档位 = 2;
    } else if (是三档) {
      obj.档位 = 3;
    } else if (是四档) {
      obj.档位 = 4;
    }
    // else if (是五档) {
    //   obj.档位 = '小盟可分';
    // }
    if (obj.名字 in 升档) {
      obj.档位 = obj.档位 - 升档[obj.名字].number;
      obj.备注 = obj.备注 || '' + '升档原因：' + 升档[obj.名字].原因;
    }
    switch (obj.档位) {
      case 1:
        number.一档 = number.一档 + 1;
        if (议会.includes(obj.名字)) {
          number议会情况.一档 = number议会情况.一档 + 1;
        }
        break;
      case 2:
        number.二档 = number.二档 + 1;
        if (议会.includes(obj.名字)) {
          number议会情况.二档 = number议会情况.二档 + 1;
        }
        break;
      case 3:
        number.三档 = number.三档 + 1;
        if (议会.includes(obj.名字)) {
          number议会情况.三档 = number议会情况.三档 + 1;
        }
        break;
      case 4:
        number.四档 = number.四档 + 1;
        if (议会.includes(obj.名字)) {
          number议会情况.四档 = number议会情况.四档 + 1;
        }
        break;

      default:
        break;
    }
    return obj;
  });
function sortData(data: []) {
  const obj = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
  };
  data.forEach((item) => {
    switch (item.档位) {
      case 1:
        obj[1].push(item);
        break;
      case 2:
        obj[2].push(item);
        break;
      case 3:
        obj[3].push(item);
        break;
      case 4:
        obj[4].push(item);
        break;

      default:
        obj[5].push(item);
        break;
    }
  });
  const 档位1 = obj[1].sort((a, b) => b.总积分 - a.总积分);
  const 档位2 = obj[2].sort((a, b) => b.总积分 - a.总积分);
  const 档位3 = obj[3].sort((a, b) => b.总积分 - a.总积分);
  const 档位4 = obj[4].sort((a, b) => b.总积分 - a.总积分);
  return 档位1.concat(档位2).concat(档位3).concat(档位4).concat(obj[5]);
}
const 排序数据 = sortData(最终数据);

function common(columns) {
  const width = columns
    .map((item) => item.width || 100)
    .reduce((pre, next) => pre + next);
  return {
    scroll: {
      x: width,
    },
    bordered: true,
    rowKey: (record: any, index: any) => {
      const obj = {
        index, // 防止后端返回一样的数据
        ...record,
      };
      const { id } = record;
      if (id) {
        return id;
      }
      return JSON.stringify(obj);
    },
  };
}

const 堡垒数据 = {
  堡垒碎片: {
    上限: 10,
    总数: 200,
  },
  堡垒高迁: {
    上限: 4,
    总数: 90,
  },
  堡垒加速: {
    上限: 10,
    总数: 400,
  },
  堡垒大药: {
    上限: 2,
    总数: 60,
  },
  堡垒螺丝: {
    上限: 15,
    总数: 500,
  },
  堡垒技能书: {
    上限: 0,
    总数: 0,
  },
  堡垒洗练石: {
    上限: 20,
    总数: 600,
  },
  要塞火晶: {
    上限: 20,
    总数: 600,
  },
  要塞宠物: {
    上限: 3,
    总数: 100,
  },
  要塞碎片: {
    上限: 15,
    总数: 420,
  },
  要塞装备: {
    上限: 5,
    总数: 150,
  },
};

const obj = Object.keys(堡垒数据).map((item) => {
  const obj = {
    title: item,
    dataIndex: item,
    valueType: 'text',
    render: (_, item1) => {
      if (item1.奖励档位) {
        const 分配数量 = Math.floor(
          堡垒数据[item].上限 / 2 ** (item1.奖励档位 - 1),
        );
        return 分配数量;
      }
    },
  };
  return obj;
});

const TableList: React.FC<unknown> = () => {
  const [dataSource, setDataSource] = useState(排序数据);
  const columns: ProDescriptionsItemProps<API.UserInfo>[] = [
    {
      title: '排名',
      valueType: 'index',
      width: 50,
    },
    {
      title: '名字',
      dataIndex: '名字',
      valueType: 'text',
      render(dom, entity) {
        if (entity.id) {
          return <Tooltip title={'id:' + entity.id}>{dom}</Tooltip>;
        }
        return <div style={{ color: 'red' }}>{dom}</div>;
      },
      width: 100,
    },
    ...dynamicColumns,
    {
      title: '其他积分',
      dataIndex: '其他积分',
      valueType: 'text',
      width: 100,
    },
    {
      title: '总积分',
      dataIndex: '总积分',
      valueType: 'text',
      width: 100,
    },
    {
      title: '小榜积分',
      hideInTable: !IS_DEV,
      dataIndex: '小榜积分',
      valueType: 'text',
      width: 100,
      render(dom, entity) {
        const list = Object.entries(entity).filter(([key, _]) => {
          if (
            ['名字', '小榜积分', '总积分', '综合积分', '档位'].includes(key)
          ) {
            return false;
          }
          if (key.includes('国战') || key.includes('大作战')) {
            return false;
          }
          return true;
        });
        return (
          <div>
            <Tooltip
              title={
                <div>
                  {list.map(([key, value]) => {
                    return (
                      <div>
                        <Tooltip
                          title={
                            <div>
                              {Object.entries(value).map(([key, value]) => {
                                return (
                                  <div>
                                    {key}：{value}
                                  </div>
                                );
                              })}
                            </div>
                          }
                        >
                          <a>详情</a>
                        </Tooltip>
                        <span style={{ marginLeft: 10 }}>{key}</span>
                      </div>
                    );
                  })}
                </div>
              }
            >
              <a>详情</a>
            </Tooltip>
            <span style={{ marginLeft: 10 }}>{dom}</span>
          </div>
        );
      },
    },
    {
      title: '综合积分',
      hideInTable: !IS_DEV,
      dataIndex: '综合积分',
      valueType: 'text',
      width: 100,
    },
    {
      title: '档位',
      dataIndex: '档位',
      valueType: 'text',
      width: 80,
    },
    {
      title: '备注',
      dataIndex: '备注',
      valueType: 'text',
    },
    {
      title: '是否移民',
      dataIndex: '是否移民',
      render(dom, entity) {
        if (dom) {
          return '是';
        }
        return '否';
      },
    },
  ];

  return (
    <PageContainer
      header={{
        title: '个人排名',
      }}
    >
      <ProTable<API.UserInfo>
        title={() => (
          <>
            <h3>详情名词解释</h3>
            <div>
              分数：活动中该账号的实际分数+活动中其他账号（小号或者朋友号）的的实际分数
            </div>
            <div>排名：活动中的实际排名</div>
            <div>自身分数：活动中该账号的实际分数</div>
            <div>
              转换分数：不同活动消耗材料得到的分数不同，这个分数保证每个活动消耗同样的材料得到一样的分数
            </div>
            <div>
              积分：转换分数/国战低保分（{国战低保分}
              ），数字小方便看，能看出上了几倍低保分
            </div>
            {/* <div>小盟可分：有位置的情况可以进小盟分配（每期平均积分大于9）</div> */}
            <h3>档位数据</h3>
            <div>
              <span>一档: {number.一档} </span>
              <span>二档: {number.二档} </span>
              <span>三档: {number.三档} </span>
              <span>四档: {number.四档} </span>
              <span>
                总数: {number.一档 + number.二档 + number.三档 + number.四档}
              </span>
            </div>
            {(() => {
              const 小榜 = [];
              for (let index = 1; index < dataSource.length; index++) {
                if (index > 40) {
                  break;
                }
                const element = dataSource[index];
              }
              return <div></div>;
            })()}
          </>
        )}
        toolBarRender={() => {
          return [
            <Button
              type="primary"
              onClick={() => {
                const data = JSON.parse(JSON.stringify(dataSource)).sort(
                  (a, b) => b.一期积分 - a.一期积分,
                );
                // const names = data
                //   .map((item) => item.名字)
                //   .filter((_, index) => index < 15);
                // Modal.info({ title: '前15名', content: names });
                setDataSource(data);
              }}
            >
              按第1期国战积分排序
            </Button>,
            <Button
              type="primary"
              onClick={() => {
                const data = JSON.parse(JSON.stringify(dataSource)).sort(
                  (a, b) => b.二期积分 - a.二期积分,
                );
                // const names = data
                //   .map((item) => item.名字 + ' | ')
                //   .filter((_, index) => index < 15);
                // Modal.info({ title: '前15名', content: names });
                setDataSource(data);
              }}
            >
              按第2期国战积分排序
            </Button>,
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const data = JSON.parse(JSON.stringify(dataSource)).sort(
                    (a, b) => b.总积分 - a.总积分,
                  );
                  setDataSource(data);
                }}
              >
                按总积分排序
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const data = JSON.parse(JSON.stringify(dataSource)).sort(
                    (a, b) => b.小榜积分 - a.小榜积分,
                  );
                  setDataSource(data);
                }}
              >
                按小榜积分排序
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const data = JSON.parse(JSON.stringify(dataSource)).sort(
                    (a, b) => b.综合积分 - a.综合积分,
                  );
                  setDataSource(data);
                }}
              >
                按综合积分排序
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const list = nameList
                    .filter((item) => item.id)
                    .map((item) => item.id);
                  const setList = new Set();
                  const duplicates = [];
                  list.forEach((item) => {
                    if (setList.has(item)) {
                      duplicates.push(item);
                    } else {
                      setList.add(item);
                    }
                  });

                  if (list.length === [...new Set(list)].length) {
                    Modal.info({ title: '没有重复' });
                  } else {
                    Modal.error({
                      title: '存在重复',
                      content: `一共数据${
                        list.length
                      }条，重复数据有${JSON.stringify(duplicates)}`,
                    });
                  }
                }}
              >
                名字重复检测
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const 非议会一档 = number.一档 - number议会情况.一档;
                  const 非议会二档 = number.二档 - number议会情况.二档;
                  const 非议会三档 = number.三档 - number议会情况.三档;
                  const 非议会四档 = number.四档 - number议会情况.四档;
                  const 分配情况 = Object.entries(堡垒数据).map(
                    ([key, value]) => {
                      const 实际分配 =
                        value.上限 * (议会.length + 非议会一档) +
                        Math.floor(value.上限 / 2) * 非议会二档 +
                        Math.floor(value.上限 / 4) * 非议会三档 +
                        Math.floor(value.上限 / 8) * 非议会四档;
                      return [key, { ...value, 实际分配 }];
                    },
                  );
                  Modal.info({
                    content: (
                      <>
                        <div>
                          <span>一档: {number议会情况.一档} </span>
                          <span>二档: {number议会情况.二档} </span>
                          <span>三档: {number议会情况.三档} </span>
                          <span>四档: {number议会情况.四档} </span>
                          <span>
                            总数:
                            {number议会情况.一档 +
                              number议会情况.二档 +
                              number议会情况.三档 +
                              number议会情况.四档}
                          </span>
                        </div>
                        <div>
                          <span>一档: {非议会一档}</span>
                          <span>二档: {非议会二档}</span>
                          <span>三档: {非议会三档}</span>
                          <span>四档: {非议会四档}</span>
                          <span>
                            总数:
                            {非议会一档 + 非议会二档 + 非议会三档 + 非议会四档}
                          </span>
                        </div>
                        <table>
                          <tr>
                            <th>奖励名</th>
                            <th>实际分配</th>
                            <th>总数</th>
                            <th>剩余数量</th>
                          </tr>
                          {分配情况.map(([key, value]) => {
                            const 剩下 = value.总数 - value.实际分配;
                            return (
                              <tr>
                                <td>{key}</td>
                                <td>{value.实际分配}</td>
                                <td>{value.总数}</td>
                                <td
                                  style={{ color: 剩下 >= 0 ? 'black' : 'red' }}
                                >
                                  {剩下}
                                </td>
                              </tr>
                            );
                          })}
                        </table>
                      </>
                    ),
                  });
                }}
              >
                分配数量检查
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const list = data['2026-03-01国战'];
                  const list排名 = list.sort((a, b) => a.排名 - b.排名);
                  const 错误 = [];
                  list排名.forEach((item, index, arr) => {
                    if (index === 0) {
                      if (item.分数 < arr[index + 1].分数) {
                        错误.push(item);
                      }
                      return;
                    }
                    if (index === arr.length - 1) {
                      if (item.分数 > arr[index - 1].分数) {
                        错误.push(item);
                      }
                      return;
                    }
                    const 分数情况 =
                      item.分数 >= arr[index + 1].分数 &&
                      item.分数 <= arr[index - 1].分数;

                    if (!分数情况) {
                      错误.push(item);
                    }
                  });
                  if (错误.length > 0) {
                    Modal.error({ title: '数据错误，看日志' });
                  }
                  console.log('错误日志', 错误);
                }}
              >
                国战分检测
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const list = [];
                  const 新白名单 = 白名单.map((item) => {
                    if (item in 名字映射) {
                    } else {
                      list.push(item);
                    }
                    return 名字映射[item];
                  });
                  const q100 = dataSource
                    .filter((item, index) => index <= 99 && item.档位)
                    .map((item) => item.名字);

                  const 白名单要删除 = 新白名单.filter(
                    (item) => !q100.includes(item),
                  );
                  const 白名单要添加 = q100.filter(
                    (item) => !新白名单.includes(item),
                  );
                  Modal.info({
                    title: '白名单情况',
                    content: (
                      <>
                        <div>
                          不存在的名字:{list.map((item) => item + ' | ')}
                        </div>
                        <div>
                          白名单要删除的名字:
                          {白名单要删除.map((item) => item + ' | ')}
                        </div>
                        <div>
                          白名单要添加的名字:
                          {白名单要添加.map((item) => item + ' | ')}
                        </div>
                      </>
                    ),
                  });
                }}
              >
                白名单检测
              </Button>
            ),
            IS_DEV && (
              <Button
                type="primary"
                onClick={() => {
                  const data = dataSource
                    .filter((item, index) => item.档位 && index <= 99)
                    .map((item) => item.名字);
                  console.log(data);
                  Modal.info({
                    title: '当前白名单情况',
                    content: JSON.stringify(data),
                  });
                }}
              >
                白名单查看
              </Button>
            ),
          ];
        }}
        pagination={false}
        search={false}
        dataSource={dataSource}
        columns={columns}
        {...common(columns)}
      />
    </PageContainer>
  );
};

export default TableList;

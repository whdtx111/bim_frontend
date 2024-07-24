interface TreeHelperConfig {
  id: string;
  children: string;
  pid: string;
}

// 默认配置
const DEFAULT_CONFIG: TreeHelperConfig = {
  id: 'id',
  children: 'children',
  pid: 'pid',
};

// 获取配置。  Object.assign 从一个或多个源对象复制到目标对象
const getConfig = (config: Partial<TreeHelperConfig>) => Object.assign({}, DEFAULT_CONFIG, config);

export const listToTreeWith = (data : any) => {
  const res: any = []
  let wbsLvOne = [],
    wbsLvTwo = [],
    wbsLvThree = [],
    wbsLvFour = []
  wbsLvOne = data.filter((item: any) => item.wbsLv === 1)
  wbsLvTwo = data.filter((item: any) => item.wbsLv === 2)
  wbsLvThree = data.filter((item: any) => item.wbsLv === 3)
  wbsLvFour = data.filter((item: any) => item.wbsLv === 4)

  for (let i = 0; i < wbsLvFour.length; ++i) {
    const four = wbsLvFour[i]
    for (let j = 0; j < wbsLvThree.length; ++j) {
      const three = wbsLvThree[j]
      if (four.wbsCode.includes(three.wbsCode)) {
        if (three.children) {
          wbsLvThree[j].children.push(four)
        } else {
          wbsLvThree[j].children = [four]
        }
        break
      }
    }
  }

  for (let i = 0; i < wbsLvThree.length; ++i) {
    const three = wbsLvThree[i]
    for (let j = 0; j < wbsLvTwo.length; ++j) {
      const two = wbsLvTwo[j]
      if (three.wbsCode.includes(two.wbsCode)) {
        if (two.children) {
          wbsLvTwo[j].children.push(three)
        } else {
          wbsLvTwo[j].children = [three]
        }
        break
      }
    }
  }

  for (let i = 0; i < wbsLvTwo.length; ++i) {
    const two = wbsLvTwo[i]
    for (let j = 0; j < wbsLvOne.length; ++j) {
      const one = wbsLvOne[j]
      if (two.wbsCode.includes(one.wbsCode)) {
        if (one.children) {
          wbsLvOne[j].children.push(two)
        } else {
          wbsLvOne[j].children = [two]
        }
        break
      }
    }
  }
  res.push({ wbsName: '长沙涌北闸', id: 0, wbsCode : 0, children: wbsLvOne })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return res
}


export function listToTree<T = any>(list: any[], config: Partial<TreeHelperConfig> = {}): T[] {
  const conf = getConfig(config) as TreeHelperConfig;
  const nodeMap = new Map();
  const result: T[] = [];
  const { id, children, pid } = conf;

  for (const node of list) {
    node[children] = node[children] || [];
    nodeMap.set(node[id], node);
  }
  for (const node of list) {
    const parent = nodeMap.get(node[pid]);
    (parent ? parent[children] : result).push(node);
  }
  return result;
}

export function treeToList<T = any>(tree: any, config: Partial<TreeHelperConfig> = {}): T {
  config = getConfig(config);
  const { children } = config;
  const result: any = [...tree];
  for (let i = 0; i < result.length; i++) {
    if (!result[i][children!]) continue;
    result.splice(i + 1, 0, ...result[i][children!]);
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return result;
}

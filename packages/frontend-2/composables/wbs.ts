export const useWbsContext = () => useState('wbsContext', () => ({
    menu: [
        {
            id: 0,
            label: '地基',
            children: [
                {
                    label: '地基',
                    name: 'child-1'
                }
            ]
        },
        {
            id: 1,
            label: '基坑',
            children: [
                {
                    label: '基坑',
                    name: 'child-2'
                }
            ]
        },
        {
            id: 2,
            label: '交通桥段',
            children: [
                {
                    label: '底板桩基',
                    name: 'child-3'
                },
                {
                    label: '基坑',
                    name: 'child-4'
                },
                {
                    label: '闸桥下部结构',
                    name: 'child-5'
                },
                {
                    label: '闸桥空心板',
                    name: 'child-6'
                },
                {
                    label: '闸桥桥面附属',
                    name: 'child-7'
                }
            ]
        },
        {
            id: 3,
            label: '闸室段',
            children: [
                {
                    label: '桩基础',
                    name: 'child-8'
                },
                {
                    label: '基坑',
                    name: 'child-9'
                },
                {
                    label: '闸室下部结构（主体结构）',
                    name: 'child-10'
                },
                {
                    label: '闸室下部结构（金属结构、机电）',
                    name: 'child-11'
                },
                {
                    label: '闸桥上部结构',
                    name: 'child-12'
                }
            ]
        },
        {
            id: 4,
            label: '外江侧消力池、海漫段',
            children: [
                {
                    label: '桩基础',
                    name: 'child-13'
                },
                {
                    label: '基坑',
                    name: 'child-14'
                },
                {
                    label: '混凝土底板及挡墙结构',
                    name: 'child-15'
                }
            ]
        },
        {
            id: 5,
            label: '迎水面翼墙段',
            children: [
                {
                    label: '桩基础',
                    name: 'child-16'
                },
                {
                    label: '基坑',
                    name: 'child-17'
                },
                {
                    label: '翼墙底板及翼墙结构',
                    name: 'child-18'
                }
            ]
        }
    ],
    list: {
        'child-1': [
            {
                id: 0,
                label: '地基',
                props: []
            }
        ],
        'child-2': [
            {   
                id: 0,
                label: '基坑',
                props: []
            }
        ],
        'child-3': [
            {
                id: 0,
                label: '灌注桩',
                props: []
            },
            {
                id: 1,
                label: '水泥搅拌桩',
                props: []
            }
        ],
        'child-4': [
            {
                id: 0,
                label: '基坑',
                props: []
            }
        ],
        'child-5': [
            {
                id: 0,
                label: '闸桥下部结构',
                props: []
            }
        ],
        'child-6': [
            {
                id: 0,
                label: '闸桥空心板',
                props: []
            }
        ],
        'child-7': [
            {
                id: 0,
                label: '闸桥桥面附属',
                props: []
            }
        ],
        'child-8': [
            {
                id: 0,
                label: '灌注桩',
                props: []
            },
            {
                id: 0,
                label: '水泥搅拌桩',
                props: []
            }
        ],
        'child-9': [
            {
                id: 0,
                label: '基坑',
                props: []
            }
        ],
        'child-10': [
            {
                id: 0,
                label: '闸室下部结构（主体结构）',
                props: []
            }
        ],
        'child-11': [
            {
                id: 0,
                label: '闸室下部结构（金属结构、机电）',
                props: []
            }
        ],
        'child-12': [
            {
                id: 0,
                label: '闸室顶板',
                props: []
            }
        ],
        'child-13': [
            {
                id: 0,
                label: 'PHC',
                props: []
            },
            {
                id: 1,
                label: '水泥搅拌桩',
                props: []
            }
        ],
        'child-14': [
            {
                id: 0,
                label: '基坑',
                props: []
            }
        ],
        'child-15': [
            {
                id: 0,
                label: '混凝土底板及挡墙结构',
                props: []
            }
        ],
        'child-16': [
            {
                id: 0,
                label: '灌注桩',
                props: []
            },
            {
                id: 1,
                label: '联体搅拌桩',
                props: []
            }
        ],
        'child-17': [
            {
                id: 0,
                label: '基坑',
                props: []
            }
        ],
        'child-18': [
            {
                id: 0,
                label: '翼墙底板及翼墙结构',
                props: []
            }
        ]
    },
    data:[
        {
            "桩深度": '-27000',
            "半径": '300',
            "垂直角度": '82',
            "面积": '84.72401804454672',
            "体积": '82.4757284243151'
        },
        {
            "桩深度": '-27',
            "半径": '0.30000000004',
            "垂直角度": '0.5213368288877138',
            "面积": '84.72401804454671',
            "体积": '82.4757284243151'
        },
        {
            "桩深度": '-27',
            "半径": '0.30000000004',
            "垂直角度": '0.5213368288877138',
            "面积": '84.72401804454671',
            "体积": '82.4757284243151'
        },
        {
            "桩深度": '-27',
            "半径": '0.30000000004',
            "垂直角度": '0.5213368288877138',
            "面积": '84.72401804454671',
            "体积": '82.4757284243151'
        },
        {
            "桩深度": '-27',
            "半径": '0.30000000004',
            "垂直角度": '0.5213368288877138',
            "面积": '84.72401804454671',
            "体积": '82.4757284243151'
        },
        {
            "桩深度": '-27',
            "半径": '0.30000000004',
            "垂直角度": '0.5213368288877138',
            "面积": '84.72401804454671',
            "体积": '82.4757284243151'
        },
        {
            "桩深度": '-27',
            "半径": '0.30000000004',
            "垂直角度": '0.5213368288877138',
            "面积": '84.72401804454671',
            "体积": '82.4757284243151'
        }
    ],
    menu_id: '',
    list_id: '',
    child_id: '',
    list_name: ''
}))
export const useWbsContext = () => useState('wbsContext', () => ({
    menu: [
        {
            label: '地基',
            children: [
                {
                    label: '地基',
                    name: 'child-1'
                }
            ]
        },
        {
            label: '基坑',
            children: [
                {
                    label: '基坑',
                    name: 'child-2'
                }
            ]
        },
        {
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
                label: '地基',
                props: []
            }
        ],
        'child-2': [
            {
                label: '基坑',
                props: []
            }
        ],
        'child-3': [
            {
                label: '灌注桩',
                props: []
            },
            {
                label: '水泥搅拌桩',
                props: []
            }
        ],
        'child-4': [
            {
                label: '基坑',
                props: []
            }
        ],
        'child-5': [
            {
                label: '闸桥下部结构',
                props: []
            }
        ],
        'child-6': [
            {
                label: '闸桥空心板',
                props: []
            }
        ],
        'child-7': [
            {
                label: '闸桥桥面附属',
                props: []
            }
        ],
        'child-8': [
            {
                label: '灌注桩',
                props: []
            },
            {
                label: '水泥搅拌桩',
                props: []
            }
        ],
        'child-9': [
            {
                label: '基坑',
                props: []
            }
        ],
        'child-10': [
            {
                label: '闸室下部结构（主体结构）',
                props: []
            }
        ],
        'child-11': [
            {
                label: '闸室下部结构（金属结构、机电）',
                props: []
            }
        ],
        'child-12': [
            {
                label: '闸室顶板',
                props: []
            }
        ],
        'child-13': [
            {
                label: 'PHC',
                props: []
            },
            {
                label: '水泥搅拌桩',
                props: []
            }
        ],
        'child-14': [
            {
                label: '基坑',
                props: []
            }
        ],
        'child-15': [
            {
                label: '混凝土底板及挡墙结构',
                props: []
            }
        ],
        'child-16': [
            {
                label: '灌注桩',
                props: []
            },
            {
                label: '联体搅拌桩',
                props: []
            }
        ],
        'child-17': [
            {
                label: '基坑',
                props: []
            }
        ],
        'child-18': [
            {
                label: '翼墙底板及翼墙结构',
                props: []
            }
        ]
    }
}))
export const useWbsContext = () => useState<any>('wbsContext', () => ({
    menu: [
        {
            id: 1,
            label: '地基',
            classify: 'category',
            children: [
                {
                    label: '地基',
                    classify: 'family',
                    children: [
                        {
                            label: '地基',
                            classify: 'type',
                            elements: [
                                {
                                    label: '0#台-1桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-2 桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-3桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-4桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-5桩基',
                                    classify: 'element'
                                },                                                                                                
                            ]
                        }
                    ]
                }
            ]
        },
        {
            id: 2,
            label: '基坑',
            classify: 'category',
            children: [
                {
                    label: '基坑',
                    classify: 'family',
                    children: [
                        {
                            label: '基坑',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                }
            ]
        },
        {
            id: 3,
            label: '交通桥段',
            classify: 'category',
            children: [
                {
                    label: '底板桩基',
                    classify: 'family',
                    children: [
                        {
                            label: '灌注桩',
                            classify: 'type',
                            elements: [
                                {
                                    label: '0#台-1桩基',
                                    classify: 'element',
                                    data: [
                                        
                                    ]
                                },
                                {
                                    label: '0#台-2桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-3桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-4桩基',
                                    classify: 'element'
                                },
                                {
                                    label: '0#台-5桩基',
                                    classify: 'element'
                                },    
                            ]
                        },
                        {
                            label: '水泥搅拌桩',
                            classify: 'type',
                            elements: [
                                {
                                    label: '0-100#桩',
                                    classify: 'element'
                                },
                                {
                                    label: '101-200#桩',
                                    classify: 'element'
                                },
                                {
                                    label: '201-300#桩',
                                    classify: 'element'
                                },
                                {
                                    label: '301-400#桩',
                                    classify: 'element'
                                },
                                {
                                    label: '401-500#桩',
                                    classify: 'element'
                                },    
                            ]
                        }
                    ]
                },
                {
                    label: '基坑',
                    classify: 'family',
                    children: [
                        {
                            label: '基坑',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                },
                {
                    label: '闸桥下部结构',
                    classify: 'family',
                    children: [
                        {
                            label: '闸桥下部结构',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                },
                {
                    label: '闸桥空心板',
                    classify: 'family',
                    children: [
                        {
                            label: '闸桥空心板',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                },
                {
                    label: '闸桥桥面附属',
                    classify: 'family',
                    children: [
                        {
                            label: '闸桥桥面附属',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                }
            ]
        },
        {
            id: 4,
            label: '闸室段',
            children: [
                {
                    label: '桩基础',
                    classify: 'family',
                    children: [
                        {
                            label: '灌注桩',
                            classify: 'type',
                            elements: [

                            ]
                        },
                        {
                            label: '水泥搅拌桩',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                },
                {
                    label: '基坑',
                    classify: 'family',
                    children: [
                        {
                            label: '基坑',
                            classify: 'type',
                            elements: [

                            ]
                        }
                    ]
                },
                {
                    label: '闸室下部结构（主体结构）',
                    classify: 'family',
                    children: [
                        {
                            label: '闸室下部结构（主体结构）',
                            classify: 'type',
                            elements: []
                        }
                    ]
                },
                {
                    label: '闸室下部结构（金属结构、机电）',
                    classify: 'family',
                    children: [
                        {
                            label: '闸室下部结构（金属结构、机电）',
                            classify: 'type',
                            elements: []
                        }
                    ]
                },
                {
                    label: '闸桥上部结构',
                    classify: 'family',
                    children: [
                        {
                            label: '闸桥上部结构',
                            classify: 'type',
                            elements: []
                        }
                    ]
                }
            ]
        },
        {
            id: 5,
            label: '外江侧消力池、海漫段',
            children: [
                {
                    label: '桩基础',
                    classify: 'family',
                    children: [
                        {
                            label: 'PHC',
                            classify: 'type',
                            elements: []
                        },
                        {
                            label: '水泥搅拌桩',
                            classify: 'type',
                            elements: []
                        }
                    ]
                },
                {
                    label: '基坑',
                    classify: 'family',
                    children: [
                        {
                            label: '基坑',
                            classify: 'type',
                            elements: []
                        }
                    ]
                },
                {
                    label: '混凝土底板及挡墙结构',
                    classify: 'family',
                    children: [
                        {
                            label: '混凝土底板及挡墙结构',
                            classify: 'type',
                            elements: []
                        }
                    ]
                }
            ]
        },
        {
            id: 6,
            label: '迎水面翼墙段',
            children: [
                {
                    label: '桩基础',
                    classify: 'family',
                    children: [
                        {
                            label: '灌注桩',
                            classify: 'type',
                            elements: []
                        },
                        {
                            label: '联体搅拌桩',
                            classify: 'type',
                            elements: []
                        }
                    ]
                },
                {
                    label: '基坑',
                    classify: 'family',
                    children: [
                        {
                            label: '基坑',
                            classify: 'type',
                            elements: []
                        }
                    ]
                },
                {
                    label: '翼墙底板及翼墙结构',
                    classify: 'family',
                    children: [
                        {
                            label: '翼墙底板及翼墙结构',
                            classify: 'type',
                            elements: []
                        }
                    ]
                }
            ]
        }
    ],
    wbsId: null,
    wbsCol: [],
    wbsBind: false,
    wbsCode: ''
}))
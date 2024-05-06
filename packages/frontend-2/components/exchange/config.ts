    export interface Tree {
        label: string
        children?: Tree[]
    }

    export const data: Tree[] = [
        {
            label: '分类编码表',
            children: [
                {
                    label: '构建分类编码表',
                    children: [
                        {
                            label: '构建分类编码表-1',
                        },
                    ],
                },
                {
                    label: '清单编码',
                    children: [
                        {
                            label: '清单编码-1',
                        },
                    ],
                },
                {
                    label: 'WBS编码',
                    children: [
                        {
                            label: 'WBS编码-1',
                        },
                    ],
                },
                {
                    label: 'EBS编码表',
                    children: [
                        {
                            label: 'EBS编码表-1',
                        },
                    ],
                },
                {
                    label: '图号编码',
                    children: [
                        {
                            label: '图号编码-1',
                        },
                    ],
                },
            ],
        },
        {
            label: '工程量表',
            children: [
                {
                    label: '工程量清单',
                    children: [
                        {
                            label: '公路工程_桥梁',
                        },
                        {
                            label: '上部结构_梁',
                        },
                        {
                            label: '公路工程_隧道',
                        },
                    ],
                },
                {
                    label: '工程量复核清单',
                    children: [
                        {
                            label: '公路工程_0号台账',
                        },
                    ],
                },
                {
                    label: '主材清单',
                    children: [
                        {
                            label: '钢筋',
                        },
                        {
                            label: '混凝土'
                        }
                    ],
                },
            ],
        },
        {
            label: 'BOM',
            children: [
                {
                    label: 'BOM-1',
                    children: [
                        {
                            label: 'BOM-1-1',
                        },
                    ],
                },
                {
                    label: 'BOM-2',
                    children: [
                        {
                            label: 'BOM-2-1',
                        },
                    ],
                },
            ],
        },
        {
            label: '计算模板',
            children: [
                {
                    label: '计算模板-1',
                    children: [
                        {
                            label: '计算模板-1-1',
                        },
                    ],
                },
                {
                    label: '计算模板-2',
                    children: [
                        {
                            label: '计算模板-2-1',
                        },
                    ],
                },
            ],
        }
    ]

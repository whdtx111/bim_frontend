import vjmap from "vjmap";

const animateMarker = (editor: any, markerType: string) => {
    let code: string = 
`let markers = [];
// 文档地址 https://vjmap.com/doc/Marker.html
const createMarker = (lnglat, text) => {
    let marker = new vjmap.${markerType}({
        lngLat: lnglat,
        text: text
    }, {
        colors: [vjmap.randomColor(), vjmap.randomColor()],
        textColor: vjmap.randomColor()
    }).createMarker();
    marker.addTo(map);
    markers.push(marker);
};

if (isDrawLinePoint) {
    // 如果要想绘制数据中，包括线和多边形的所有点 
    vjmap.transform.convert(featureCollection, pt => {
        createMarker(map.toLngLat(pt)); 
        return pt; // 不做改变,只用于绘制
    })
} else {
    // 只绘制GeoJSON类型为Point的点
    // 遍历数据集合中的点元素
    let features = featureCollection.features;
    for (let i = 0; i < features.length; i++) {
        let geometry = features[i].geometry;
        if (geometry.type != 'Point') continue;
        createMarker(map.toLngLat(geometry.coordinates), "点ID:" + i); 
    }
}


// 最后返回用于取消清空的函数
return {
    param: markers,
    remove: (markers) => {
        for(let m of markers) {
            m.remove();
        }
    }
}
`;
    editor.setValue(code)
}

const breathingApertureMarker = (editor: any) => {
    return animateMarker(editor, "BreathingApertureMarker")
}
const diffusedApertureMarker = (editor: any) => {
    return animateMarker(editor, "DiffusedApertureMarker")
}
const fluorescenceMarker = (editor: any) => {
    return animateMarker(editor, "FluorescenceMarker")
}
const haloRingMarker = (editor: any) => {
    return animateMarker(editor, "HaloRingMarker")
}
const rotatingApertureMarker = (editor: any) => {
    return animateMarker(editor, "RotatingApertureMarker")
}
const rotatingTextBorderMarker = (editor: any) => {
    return animateMarker(editor, "RotatingTextBorderMarker")
}
export const animateMarkerButtons = [
    {
        name: '呼吸的光圈',
        click: breathingApertureMarker
    },
    {
        name: '扩散的点',
        click: diffusedApertureMarker
    },
    {
        name: '荧光点',
        click: fluorescenceMarker
    },
    {
        name: '发光的光环',
        click: haloRingMarker
    },
    {
        name: '旋转的光环',
        click: rotatingApertureMarker
    },
    {
        name: '旋转的文本框',
        click: rotatingTextBorderMarker
    }
]
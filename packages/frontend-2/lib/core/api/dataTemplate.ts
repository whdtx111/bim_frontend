import request from '~~/lib/server/request/service';

export function getTemplateList(data: any){
    return request({
        url: '/sp/template/getTemplateList.do',
        method: 'get',
        params: { data }
    })
}
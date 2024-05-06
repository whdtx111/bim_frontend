export interface JsonColumn {
  prop: string;
  label: string;
  editable: boolean;
  type: 'input';
}

export interface JsonInfo {
    // 列名
    columnName: JsonColumn[];
    // 数据
    rowData: any[];
}

export class Json {
    blob?: Blob;
    constructor(blob: Blob){
        this.blob = blob;
    }
    /**
     * @description: blob转ArrayBuffer（用于后续生成文件数据）
     * @return {Promise<ArrayBuffer>} ArrayBuffer
    */
    private readFile(): Promise<string> {
        return new Promise<string>((resolve, reject) => {
            let reader = new FileReader();
            if (!this.blob) {
                reject('上传文件异常!');
            } else {
                reader.readAsText(this.blob, 'UTF-8');
                reader.onload = (ev) => {
                    resolve(ev.target!.result as string);
                };
            }
        });
    }
    public async extractJsonToList(): Promise<JsonInfo> {
        const text = await this.readFile();
        let res: JsonInfo = { columnName: [], rowData: [] };

        try{
            const extractText = JSON.parse(text);
            const props:string[] = [];
            res.columnName = extractText.data[0].map((item: string, index: number) => {
                const prop = `prop-${index}`;
                props.push(prop);
                const data = { prop, label: item, value: item, name: item, type: 'input', editable: false };
                return data;
            });
            res.rowData = extractText.data.slice(1).map((item: any, index: number) => {
                const data: { [ prop:string ]: string } = {};
                item.map((value: string, index: number) => {
                    data[props[index]] = value;
                })
                return data;
            })
        }catch(e){
            res = { columnName: [], rowData: [] };
        }
        return res;
    }
}
import ExcelJS from 'exceljs';

// 导入参数数据类型
export interface importExcelType {
  /**
   * 第 i 张工作表
   */
  i?: number;
  /**
   * 表格表头字段数组
   */
  header: readonly any[];
}

export interface ExcelColumn{
  prop: string;
  label: string;
  editable: boolean;
  type: 'input';
}

export interface ExcelInfo {
    // 表名
    sheetName: string;
    // 列名
    columnName: ExcelColumn[];
    // 数据
    rowData: any[];
}

export class Excel {
  blob?: Blob;                      // 导入的blob文件
  worksheet?: ExcelJS.Worksheet;  // 当前工作表
  header: string[];             // 表头字段数组
  constructor(blob?: Blob) {
    this.blob = blob;
    this.worksheet = undefined;
    this.header = [];
  }
    /**
   * @description: blob转ArrayBuffer（用于后续生成文件数据）
   * @return {Promise<ArrayBuffer>} ArrayBuffer
   */
  private readFile(): Promise<ArrayBuffer> {
    return new Promise<ArrayBuffer>((resolve, reject) => {
      let reader = new FileReader();
      if (!this.blob) {
        reject('上传文件异常!');
      } else {
        reader.readAsArrayBuffer(this.blob);
        reader.onload = (ev) => {
          resolve(ev.target!.result as ArrayBuffer);
        };
      }

    });
  }
  
   /**
   * @description: 导入excel文件获取workbook（workbook属性方法参考exceljs文档）
   * @return {Promise<ExcelJS.Workbook>} 
   */
  public async getWorkBook(): Promise<ExcelJS.Workbook> {
    let buffer = await this.readFile();
    const workbook = new ExcelJS.Workbook();
    return await workbook.xlsx.load(buffer);
  }
  
    /**
   * @description: 将 excel 第i张工作表的数据转为对象数据
   * @param {number} i 工作表序号
   * @param {string[]} header 表头字段数组
   * @return {Promise<Record<(typeof header)[number], string>[]>} 
   * 传入表头作为字段的对象数组(每个元素对象对应每一行)
   */
  public async importExcel(options: importExcelType): Promise<Record<(typeof header)[number], string>[]> {
    const { i = 1, header } = options;
    const workbook = await this.getWorkBook();
    const worksheet = workbook.getWorksheet(i);
    console.log('worksheet:', worksheet);
    // excel导入后返回的数组
    const excelList: Record<(typeof header)[number], string>[] = [];

    worksheet?.getSheetValues().filter(temp => !!temp?.length).forEach(item => {   
      // 移除空行
      // 移除每行首个空元素
      (item as string[]).shift();
      // 定义临时对象存储每一行内容
      let tempObj: Record<(typeof header)[number], string> = {};
      (item as string[]).forEach((item2, index2) => {
        tempObj[header[index2]] = item2;
      })
      excelList.push(tempObj);
    })
    return excelList
  }
  public async extractExcelToList(): Promise<ExcelInfo> {
    const workbook = await this.getWorkBook();
    const worksheet = workbook.getWorksheet(1);
    console.log('worksheet:', worksheet);
    const excelList: ExcelInfo = {
        sheetName: '',
        columnName: [],
        rowData: []
    };

    excelList.sheetName = worksheet?.name || "";
    excelList.columnName = worksheet?.model?.rows?.[1]?.cells?.map((item: ExcelColumn & {value: any}) => {
      const data = { prop: item.value, label: item.value, value: item.value, name: item.value, type: 'input', editable: false }
      return data;
    }) || [];
    excelList.rowData = worksheet?.model?.rows?.slice(2)?.map((item:{ cells: ExcelColumn[] }) => {
        const data:{ [propName: string]: string; } = {};
        item.cells.forEach((item: ExcelColumn, index) => {
            data[excelList.columnName?.[index].prop] = item.value || '';
        })
        return data;
    }) || [];

    return excelList;
  }
}

// 导出Excel
export const exportExcel = async (header: any, data: any) => {
  // 创建工作簿
  const _workbook = new ExcelJS.Workbook();
  // 添加工作表
  const _sheet1 = _workbook.addWorksheet("sheet1");

  _sheet1.columns = header;

  data.map((item: any) => {
    _sheet1.addRow(item);
  })

  console.log('_sheet1:', _sheet1);
  const buffer = await _workbook.xlsx.writeBuffer();
  const _file = new Blob([buffer], {
    type: "type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8',"
  })
  return _file;
};
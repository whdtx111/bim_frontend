#!/usr/bin/env python
# coding: utf-8

# In[3]:


import json
import rpack  
from PIL import Image
import os
import random

file_path = r"batchObjetcts(1).js" # 文件夹路径
rectangles = []
rectangles_ID = []

with open(file_path,'r',encoding='UTF-8') as f:
    data = json.loads(f.read())
for item1 in data:
#     for item2 in item1["size"]:
    ID = str(item1["object"]["_renderView"]["_batchId"])
    width = int(item1["size"]["x"])+1
    height = int(item1["size"]["y"])+1
#     ID = item1["ID"]
    size_tuple = (width ,height)
    rectangles.append(size_tuple)
    rectangles_ID.append(ID)
#print(rectangles)


# In[8]:


positions = rpack.pack(rectangles)
# print(positions)

result = []
i = 0
for j in range(0,len(rectangles)):

    id_dict = {}
    value = rectangles_ID[i]
    id_dict['id'] = value
    
    location_dict = {}
    x = positions[i][0]
    y = positions[i][1]
    location_list = [x,y]
    keys = ['x', 'y']
    for value, key in zip(location_list, keys):  
        location_dict[key] = value  
    
    id_dict.update(location_dict)
    result.append(id_dict)
    
    i += 1

print(result)


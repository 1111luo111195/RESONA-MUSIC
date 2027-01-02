







// CourseList 為本專案自訂的陣列工具，以課堂常用 for 迴圈實作資料處理。
var CourseList = {
  // forEach：逐筆執行 action 函式，i in list 可略過空白索引。
  forEach: function (list, action) {
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list) action(list[i], i, list);
    }
  },
  // map：將每筆資料交給 change 函式轉換，回傳新陣列。
  map: function (list, change) {
    var result = new Array(list.length);
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list) result[i] = change(list[i], i, list);
    }
    return result;
  },
  // filter：check 回傳 true 的資料才加入結果陣列。
  filter: function (list, check) {
    var result = [];
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list && check(list[i], i, list)) result.push(list[i]);
    }
    return result;
  },
  // find：找到第一項符合條件的資料便回傳。
  find: function (list, check) {
    for (var i = 0, length = list.length; i < length; i++) {
      var item = list[i];
      if (check(item, i, list)) return item;
    }
    return undefined;
  },
  // some：只要有一項符合條件就回傳 true。
  some: function (list, check) {
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list && check(list[i], i, list)) return true;
    }
    return false;
  },
  // every：每一項皆符合條件才回傳 true。
  every: function (list, check) {
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list && !check(list[i], i, list)) return false;
    }
    return true;
  },
  // reduce：用 combine 逐筆累計或整合資料，initial 是初始值。
  reduce: function (list, combine, initial) {
    var total = initial;
    var start = 0;
    if (arguments.length < 3) {
      while (start < list.length && !(start in list)) start++;
      if (start === list.length) throw new TypeError('空陣列沒有初始值');
      total = list[start++];
    }
    for (var i = start, length = list.length; i < length; i++) {
      if (i in list) total = combine(total, list[i], i, list);
    }
    return total;
  },
  // flatMap：逐筆轉換後，將巢狀陣列的一層內容展開到同一個結果陣列。
  flatMap: function (list, change) {
    var result = [];
    for (var i = 0, length = list.length; i < length; i++) {
      if (!(i in list)) continue;
      var items = change(list[i], i, list);
      if (Array.isArray(items)) {
        for (var j = 0; j < items.length; j++) {
          if (j in items) result.push(items[j]);
        }
      } else {
        result.push(items);
      }
    }
    return result;
  }
};

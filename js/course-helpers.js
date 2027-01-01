/*
 * 課程版 V24：陣列處理共用函式
 * Ch03：for 迴圈、if 條件；Ch04：函式、參數、回傳值、物件；
 * Ch05：陣列、length、索引、push（新增陣列元素）。
 * 網站原本使用 ES6 的 map/filter/find 等方法，改用以下基本迴圈，
 * 同時保留舊方法的行為，不影響商品、訂單、會員等資料。
 * check / change 是傳入的函式（回呼函式）；每次迴圈呼叫一次。
 */
var CourseList = {
  forEach: function (list, action) {
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list) action(list[i], i, list);
    }
  },
  map: function (list, change) {
    var result = new Array(list.length);
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list) result[i] = change(list[i], i, list);
    }
    return result;
  },
  filter: function (list, check) {
    var result = [];
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list && check(list[i], i, list)) result.push(list[i]);
    }
    return result;
  },
  find: function (list, check) {
    for (var i = 0, length = list.length; i < length; i++) {
      var item = list[i];
      if (check(item, i, list)) return item;
    }
    return undefined;
  },
  some: function (list, check) {
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list && check(list[i], i, list)) return true;
    }
    return false;
  },
  every: function (list, check) {
    for (var i = 0, length = list.length; i < length; i++) {
      if (i in list && !check(list[i], i, list)) return false;
    }
    return true;
  },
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

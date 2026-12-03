export function resolveSort(sortBy, sortOrder, allowedColumns, defaultColumn) {
  const column =
    sortBy && Object.prototype.hasOwnProperty.call(allowedColumns, sortBy)
      ? allowedColumns[sortBy]
      : defaultColumn;
  const direction = sortOrder?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return { column, direction };
}

export class FilterBuilder {
  constructor() {
    this.conditions = [];
    this.values = [];
  }

  addILike(columnSql, rawValue) {
    const trimmed = rawValue?.trim();
    if (trimmed) {
      this.values.push(`%${trimmed}%`);
      this.conditions.push(`${columnSql} ILIKE $${this.values.length}`);
    }
    return this;
  }

  addEquals(columnSql, rawValue) {
    const trimmed = rawValue?.trim();
    if (trimmed) {
      this.values.push(trimmed);
      this.conditions.push(`${columnSql} = $${this.values.length}`);
    }
    return this;
  }

  addCustom(build, value) {
    this.values.push(value);
    this.conditions.push(build(this.values.length));
    return this;
  }

  buildWhereClause() {
    if (this.conditions.length === 0) {
      return { whereSql: '', params: [] };
    }
    return {
      whereSql: `WHERE ${this.conditions.join(' AND ')}`,
      params: this.values,
    };
  }

  getParams() {
    return this.values;
  }

  getNextIndex() {
    return this.values.length + 1;
  }
}

export function normalizeSortOrder(val) {
  return val?.toLowerCase() === 'desc' ? 'desc' : 'asc';
}

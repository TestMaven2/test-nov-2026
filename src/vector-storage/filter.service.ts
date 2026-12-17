import { Injectable } from '@nestjs/common';
import { SearchFilter } from './filters/search-filter';
import { SearchFilterMatcher } from './filters/search-filter-matcher';
import { SearchFilterParameter } from './filters/search-filter-parameter';

@Injectable()
export class FilterService {
  createSearchFilter(insuranceType: string): SearchFilter {
    const filter: SearchFilter = new SearchFilter();

    // Для вопросов по обоим видам страхования возвращаем пустой фильтр,
    // чтобы поиск был по всем документам
    if (insuranceType === 'both') {
      return filter;
    }

    // Создаём "мэтчеры" для поиска документов, относящихся ко всем
    // видам страхования и тому виду, по которому пришёл запрос
    const matcher1: SearchFilterMatcher = new SearchFilterMatcher();
    matcher1.value = insuranceType;
    const matcher2: SearchFilterMatcher = new SearchFilterMatcher();
    matcher2.value = 'both';

    // Создаём поисковые параметры, где указываем по какому параметру
    // должен осуществляться поиск, и какое значение этого параметра
    // мы ищем (значение указано в объекте-мэтчере)
    const parameter1: SearchFilterParameter = new SearchFilterParameter();
    parameter1.key = 'metadata.insuranceType';
    parameter1.match = matcher1;
    const parameter2: SearchFilterParameter = new SearchFilterParameter();
    parameter2.key = 'metadata.insuranceType';
    parameter2.match = matcher2;

    // Добавляем поисковые параметры в фильтр
    filter.should = [parameter1, parameter2];

    return filter;
  }
}

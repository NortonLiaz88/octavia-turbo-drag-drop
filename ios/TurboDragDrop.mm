#import "TurboDragDrop.h"

#import "WordLayout.h"

static std::vector<int> toInts(NSArray *array)
{
  std::vector<int> result;
  result.reserve(array.count);
  for (NSNumber *number in array) {
    result.push_back(number.intValue);
  }
  return result;
}

static std::vector<double> toDoubles(NSArray *array)
{
  std::vector<double> result;
  result.reserve(array.count);
  for (NSNumber *number in array) {
    result.push_back(number.doubleValue);
  }
  return result;
}

template <typename T>
static NSDictionary *numbers(const std::vector<T> &values)
{
  NSMutableArray *result = [NSMutableArray arrayWithCapacity:values.size()];
  for (const T value : values) {
    [result addObject:@(value)];
  }
  return @{@"result" : result};
}

@implementation TurboDragDrop
RCT_EXPORT_MODULE()

- (NSDictionary *)move:(NSArray *)input from:(double)from to:(double)to
{
  return numbers(turbodragdrop::move(toDoubles(input), (int)from, (int)to));
}

- (NSNumber *)between:(double)value min:(double)min max:(double)max inclusive:(BOOL)inclusive
{
  return @(turbodragdrop::between(value, min, max, inclusive));
}

- (NSNumber *)lastOrder:(NSArray *)orders
{
  return @(turbodragdrop::lastOrder(toInts(orders)));
}

- (NSDictionary *)remove:(NSArray *)orders index:(double)index
{
  return numbers(turbodragdrop::remove(toInts(orders), (int)index));
}

- (NSDictionary *)reorder:(NSArray *)orders from:(double)from to:(double)to
{
  return numbers(turbodragdrop::reorder(toInts(orders), (int)from, (int)to));
}

- (NSDictionary *)calculateLayout:(NSArray *)orders
                           widths:(NSArray *)widths
                   containerWidth:(double)containerWidth
                       wordHeight:(double)wordHeight
                          wordGap:(double)wordGap
                          lineGap:(double)lineGap
                              rtl:(BOOL)rtl
{
  NSMutableArray *result = [NSMutableArray arrayWithCapacity:orders.count];
  for (const auto &position : turbodragdrop::calculate(
           toInts(orders), toDoubles(widths), containerWidth, wordHeight, wordGap, lineGap, rtl)) {
    [result addObject:@{@"x" : @(position.x), @"y" : @(position.y)}];
  }
  return @{@"result" : result};
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeTurboDragDropSpecJSI>(params);
}

@end

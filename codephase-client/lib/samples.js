export const defaultCodes = {
  c: `#include <stdio.h>
int main() {
    printf("Hello, C!\\n");
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    cout << "Hello, C++!" << endl;
       return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}`,
};
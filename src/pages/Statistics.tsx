import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { studentService, StudentStats } from '@/services/studentService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Filter } from 'lucide-react';

const Statistics = () => {
  const [statistics, setStatistics] = useState<StudentStats[]>([]);
  const [filteredStatistics, setFilteredStatistics] = useState<StudentStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      setFilteredStatistics(statistics.filter(s => s.class === selectedClass));
    } else {
      setFilteredStatistics(statistics);
    }
  }, [selectedClass, statistics]);

  const fetchStatistics = async () => {
    try {
      setIsLoading(true);
      const data = await studentService.getStudentStats();
      setStatistics(data.usersScores);
      setFilteredStatistics(data.usersScores);
    } catch (error) {
      console.error('Gagal mengambil statistik:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate chapter columns (C1 to C13)
  const chapters = Array.from({ length: 13 }, (_, i) => `C${i + 1}`);

  // Calculate average scores per chapter (based on ALL data as requested)
  const chapterAverages = chapters.map(chapter => {
    const scores = statistics
      .map(student => student.chapterScores[chapter] || 0)
      .filter(score => score > 0);

    const average = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

    return {
      chapter,
      average: Math.round(average * 100) / 100,
      studentCount: scores.length
    };
  });

  // Generate A-Z classes
  const classes = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Statistik Mahasiswa</h1>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Statistik Mahasiswa</h1>

      {/* Chapter Averages Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Rata-rata Nilai per Chapter</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chapterAverages}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="chapter" />
              <YAxis domain={[0, 100]} />
              <Tooltip
                formatter={(value: number, name: string) => [
                  `${value}%`,
                  name === 'average' ? 'Nilai Rata-rata' : name
                ]}
              />
              <Bar dataKey="average" fill="hsl(142 69% 58%)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Statistics Table */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
          <CardTitle>Statistik Mahasiswa Individual</CardTitle>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="text-purple-600 border-purple-200 hover:bg-purple-50">
                + Pengklasifikasian kelas {selectedClass && `(${selectedClass})`}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Pilih Kelas</h4>
                  <p className="text-sm text-muted-foreground">
                    Filter tabel di bawah berdasarkan kelas siswa.
                  </p>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  <Button
                    variant={selectedClass === null ? "default" : "outline"}
                    className="col-span-6 h-8"
                    onClick={() => setSelectedClass(null)}
                  >
                    Semua
                  </Button>
                  {classes.map((cls) => (
                    <Button
                      key={cls}
                      variant={selectedClass === cls ? "default" : "outline"}
                      className="h-8 w-full p-0"
                      onClick={() => setSelectedClass(cls === selectedClass ? null : cls)}
                    >
                      {cls}
                    </Button>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">ID</TableHead>
                  <TableHead className="min-w-[150px]">Nama</TableHead>
                  <TableHead className="w-[100px]">Kelas</TableHead>
                  {chapters.map(chapter => (
                    <TableHead key={chapter} className="text-center min-w-16">
                      {chapter}
                    </TableHead>
                  ))}
                  <TableHead className="text-center font-semibold min-w-24">Rata-rata</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStatistics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={chapters.length + 4} className="text-center py-8 text-muted-foreground">
                      Tidak ada data statistik tersedia untuk filter ini
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStatistics.map((student) => {
                    const scores = chapters.map(chapter => student.chapterScores[chapter] || 0);
                    const validScores = scores.filter(score => score > 0);
                    const average = validScores.length > 0
                      ? Math.round((validScores.reduce((a, b) => a + b, 0) / validScores.length) * 100) / 100
                      : 0;

                    return (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">
                          {student.id}
                        </TableCell>
                        <TableCell className="font-medium">
                          {student.name}
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            {student.class}
                          </span>
                        </TableCell>
                        {chapters.map(chapter => {
                          const score = student.chapterScores[chapter];
                          return (
                            <TableCell key={chapter} className="text-center">
                              {score ? (
                                <span className={`font-medium ${score >= 80 ? 'text-green-600' :
                                  score >= 60 ? 'text-yellow-600' :
                                    'text-red-600'
                                  }`}>
                                  {score}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center font-semibold">
                          {average > 0 ? (
                            <span className={`${average >= 80 ? 'text-green-600' :
                              average >= 60 ? 'text-yellow-600' :
                                'text-red-600'
                              }`}>
                              {average}%
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Tertinggi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {chapterAverages.length > 0 ? Math.max(...chapterAverages.map(c => c.average)).toFixed(1) : '0.0'}%
            </div>
            <p className="text-xs text-muted-foreground">
              Chapter dengan kinerja terbaik
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Terendah</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {chapterAverages.some(c => c.average > 0)
                ? Math.min(...chapterAverages.filter(c => c.average > 0).map(c => c.average)).toFixed(1)
                : '0.0'}%
            </div>
            <p className="text-xs text-muted-foreground">
              Membutuhkan peningkatan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Keseluruhan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {chapterAverages.length > 0
                ? (chapterAverages.reduce((a, b) => a + b.average, 0) / chapterAverages.length).toFixed(1)
                : '0.0'}%
            </div>
            <p className="text-xs text-muted-foreground">
              Di seluruh chapter
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default Statistics;
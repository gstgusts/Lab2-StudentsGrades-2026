using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Lab2.DataAccess
{
    public class Grade
    {
        [Key]
        public int Id { get; set; }

        public int? Value { get; set; }

        [StringLength(200)]
        public string? Comment { get; set; }

        public Subject? Subject { get; set; }

        public DateTime? Date { get; set; }

        [Required]
        public int StudentId { get; set; }

        [Required]
        public int SubjectId { get; set; }
    }
}
